import { TowerDefenseEngine } from './tower-defense.engine';
import { PATH } from './tower-defense.map';
import {
  BASE_HEALTH,
  START_GOLD,
  TOWER_STATS,
  WAVES_BY_MODE,
} from './tower-defense.constants';
import type { TowerDefenseState } from './tower-defense.types';
import { sellValue, upgradeCost } from './tower-defense.validators';

const ctx = (userId: string) => ({
  userId,
  roomId: 'r1',
  sessionId: 's1',
  timestamp: new Date(),
});

/** First buildable cell: not on the enemy path. */
function freeCell(skip = 0): { x: number; y: number } {
  const onPath = new Set(PATH.map((c) => `${c.x},${c.y}`));
  const out: { x: number; y: number }[] = [];
  for (let y = 0; y < 7; y++)
    for (let x = 0; x < 10; x++)
      if (!onPath.has(`${x},${y}`)) out.push({ x, y });
  return out[skip];
}

describe('TowerDefenseEngine', () => {
  let engine: TowerDefenseEngine;
  const ids = ['a', 'b'];

  /** Deterministic opener: player `a` on the clock. */
  function start(
    players = ids,
    mode: 'quick' | 'classic' | 'marathon' = 'classic',
  ) {
    const s = engine.initializeState(players, {
      options: { theme: 'adventure', mode },
    });
    s.currentTurnIndex = 0;
    s.roundStarterIndex = 0;
    return s;
  }

  const run = (
    s: TowerDefenseState,
    user: string,
    action: string,
    payload?: unknown,
  ) => {
    const r = engine.executeAction(s, action, ctx(user), payload);
    if (!r.success) throw new Error(`${action} failed: ${r.error}`);
    return r.state!;
  };

  beforeEach(() => {
    engine = new TowerDefenseEngine();
  });

  describe('initializeState', () => {
    it('seats everyone with starting gold and a full base', () => {
      const s = engine.initializeState(['a', 'b', 'c']);
      expect(s.players).toHaveLength(3);
      expect(s.players.every((p) => p.gold === START_GOLD && p.alive)).toBe(
        true,
      );
      expect(s.baseHealth).toBe(BASE_HEALTH);
      expect(s.wave).toBe(1);
      expect(s.endedThisRound).toEqual([]);
    });

    it.each(['quick', 'classic', 'marathon'] as const)(
      'sets the wave count for %s mode',
      (mode) => {
        expect(start(ids, mode).totalWaves).toBe(WAVES_BY_MODE[mode]);
      },
    );

    it('picks the opening player at random within the seats', () => {
      const seen = new Set<number>();
      for (let i = 0; i < 200; i++) {
        const idx = engine.initializeState([
          'a',
          'b',
          'c',
          'd',
        ]).currentTurnIndex;
        expect(idx).toBeGreaterThanOrEqual(0);
        expect(idx).toBeLessThan(4);
        seen.add(idx);
      }
      expect(seen.size).toBeGreaterThan(1);
    });

    it('supports a solo player', () => {
      const s = engine.initializeState(['solo']);
      expect(s.currentTurnIndex).toBe(0);
    });
  });

  describe('place_tower', () => {
    it('builds a tower and charges the owner', () => {
      const cell = freeCell();
      const s = run(start(), 'a', 'place_tower', { type: 'arrow', ...cell });
      expect(s.towers).toHaveLength(1);
      expect(s.towers[0]).toMatchObject({
        ownerId: 'a',
        type: 'arrow',
        level: 1,
        ...cell,
      });
      expect(s.players[0].gold).toBe(START_GOLD - TOWER_STATS.arrow.cost);
    });

    it('rejects the enemy path, occupied cells and off-board cells', () => {
      let s = start();
      const path = PATH[3];
      expect(
        engine.validateAction(s, 'place_tower', ctx('a'), {
          type: 'arrow',
          ...path,
        }),
      ).toBe(false);
      const cell = freeCell();
      s = run(s, 'a', 'place_tower', { type: 'arrow', ...cell });
      expect(
        engine.validateAction(s, 'place_tower', ctx('a'), {
          type: 'arrow',
          ...cell,
        }),
      ).toBe(false);
      expect(
        engine.validateAction(s, 'place_tower', ctx('a'), {
          type: 'arrow',
          x: 99,
          y: 0,
        }),
      ).toBe(false);
      expect(
        engine.validateAction(s, 'place_tower', ctx('a'), {
          type: 'arrow',
          x: 0.5,
          y: 0,
        }),
      ).toBe(false);
    });

    it('rejects unknown tower types and unaffordable towers', () => {
      let s = start();
      expect(
        engine.validateAction(s, 'place_tower', ctx('a'), {
          type: 'laser',
          ...freeCell(),
        }),
      ).toBe(false);
      s = run(s, 'a', 'place_tower', { type: 'sniper', ...freeCell(0) });
      expect(
        engine.validateAction(s, 'place_tower', ctx('a'), {
          type: 'sniper',
          ...freeCell(1),
        }),
      ).toBe(false);
    });

    it("rejects building out of turn or for someone who isn't playing", () => {
      const s = start();
      expect(
        engine.validateAction(s, 'place_tower', ctx('b'), {
          type: 'arrow',
          ...freeCell(),
        }),
      ).toBe(false);
      expect(
        engine.validateAction(s, 'place_tower', ctx('zzz'), {
          type: 'arrow',
          ...freeCell(),
        }),
      ).toBe(false);
    });
  });

  describe('upgrade_tower / sell_tower', () => {
    const built = () =>
      run(start(), 'a', 'place_tower', { type: 'cannon', ...freeCell() });

    it('upgrades up to the max level, charging each step', () => {
      let s = built();
      s.players[0].gold = 500;
      const tower = s.towers[0];
      const gold = s.players[0].gold;
      s = run(s, 'a', 'upgrade_tower', { towerId: tower.id });
      expect(s.towers[0].level).toBe(2);
      expect(s.players[0].gold).toBe(gold - upgradeCost(tower));
    });

    it('refuses to upgrade past level 3 or without gold', () => {
      let s = built();
      s.players[0].gold = 10_000;
      s = run(s, 'a', 'upgrade_tower', { towerId: 1 });
      s = run(s, 'a', 'upgrade_tower', { towerId: 1 });
      expect(s.towers[0].level).toBe(3);
      expect(
        engine.validateAction(s, 'upgrade_tower', ctx('a'), { towerId: 1 }),
      ).toBe(false);
      s.players[0].gold = 0;
      s.towers[0].level = 1;
      expect(
        engine.validateAction(s, 'upgrade_tower', ctx('a'), { towerId: 1 }),
      ).toBe(false);
    });

    it("cannot touch another player's tower", () => {
      let s = built();
      s = run(s, 'a', 'end_turn');
      expect(
        engine.validateAction(s, 'upgrade_tower', ctx('b'), { towerId: 1 }),
      ).toBe(false);
      expect(
        engine.validateAction(s, 'sell_tower', ctx('b'), { towerId: 1 }),
      ).toBe(false);
    });

    it('sells for a partial refund and frees the cell', () => {
      let s = built();
      const tower = s.towers[0];
      const gold = s.players[0].gold;
      s = run(s, 'a', 'sell_tower', { towerId: tower.id });
      expect(s.towers).toHaveLength(0);
      expect(s.players[0].gold).toBe(gold + sellValue(tower));
      expect(sellValue(tower)).toBeLessThan(tower.invested);
      expect(
        engine.validateAction(s, 'place_tower', ctx('a'), {
          type: 'arrow',
          x: tower.x,
          y: tower.y,
        }),
      ).toBe(true);
    });
  });

  describe('turns and waves', () => {
    it('passes the clock to the next player, then resolves the wave', () => {
      let s = start();
      s = run(s, 'a', 'end_turn');
      expect(s.wave).toBe(1);
      expect(s.playerOrder[s.currentTurnIndex]).toBe('b');
      s = run(s, 'b', 'end_turn');
      expect(s.wave).toBe(2);
      expect(s.lastWave?.wave).toBe(1);
      expect(s.endedThisRound).toEqual([]);
      // The opener rotates so no one always acts first.
      expect(s.playerOrder[s.currentTurnIndex]).toBe('b');
    });

    it('resolves immediately for a solo player', () => {
      let s = start(['solo']);
      s = run(s, 'solo', 'end_turn');
      expect(s.wave).toBe(2);
    });

    it('leaks hurt the base when nothing is defended', () => {
      let s = start(['solo']);
      s = run(s, 'solo', 'end_turn');
      expect(s.baseHealth).toBeLessThan(BASE_HEALTH);
      expect(s.lastWave?.leaked).toBe(s.lastWave?.enemiesTotal);
      expect(s.lastWave?.baseDamage).toBe(BASE_HEALTH - s.baseHealth);
    });

    it('pays kill gold to the tower owner and a clear bonus to all', () => {
      let s = start(['a', 'b']);
      const spot = freeCell();
      s = run(s, 'a', 'place_tower', { type: 'arrow', ...spot });
      const goldAfterBuild = s.players[0].gold;
      s = run(s, 'a', 'end_turn');
      s = run(s, 'b', 'end_turn');
      const report = s.lastWave!;
      expect(report.clearBonus).toBeGreaterThan(0);
      expect(s.players[1].gold).toBe(START_GOLD + report.clearBonus);
      const earned = report.goldEarned['a'] ?? 0;
      expect(s.players[0].gold).toBe(
        goldAfterBuild + earned + report.clearBonus,
      );
      expect(s.players[0].kills).toBe(report.killsByPlayer['a'] ?? 0);
    });

    it('records the towers as they stood, for client replay', () => {
      let s = start(['solo']);
      s = run(s, 'solo', 'place_tower', { type: 'arrow', ...freeCell() });
      s = run(s, 'solo', 'end_turn');
      expect(s.lastWave?.towers).toHaveLength(1);
    });

    it('is deterministic: same inputs give the same wave', () => {
      const play = () => {
        let s = start(['solo']);
        s = run(s, 'solo', 'place_tower', { type: 'arrow', ...freeCell(5) });
        s = run(s, 'solo', 'end_turn');
        const { goldEarned, killed, leaked, baseDamage } = s.lastWave!;
        return { goldEarned, killed, leaked, baseDamage };
      };
      expect(play()).toEqual(play());
    });
  });

  describe('victory and defeat', () => {
    it('loses when the base falls, and nobody wins', () => {
      let s = start(['solo']);
      s.baseHealth = 1;
      s = run(s, 'solo', 'end_turn');
      expect(engine.isGameOver(s)).toBe(true);
      expect(s.result).toBe('defeat');
      expect(engine.getWinners(s)).toEqual([]);
      expect(engine.getResult(s)).toEqual({ winnerIds: [], isDraw: false });
    });

    it('wins for the whole party after the last wave', () => {
      let s = start(['a', 'b'], 'quick');
      s.wave = s.totalWaves;
      s.baseHealth = 10_000; // survive the leak
      s.maxBaseHealth = 10_000;
      s = run(s, 'a', 'end_turn');
      s = run(s, 'b', 'end_turn');
      expect(s.result).toBe('victory');
      expect(engine.getWinners(s).sort()).toEqual(['a', 'b']);
      expect(engine.getResult(s).isDraw).toBe(false);
    });

    it('accepts no actions once the game is over', () => {
      let s = start(['solo']);
      s.baseHealth = 1;
      s = run(s, 'solo', 'end_turn');
      expect(engine.validateAction(s, 'end_turn', ctx('solo'))).toBe(false);
      expect(engine.getAvailableActions(s, 'solo')).toEqual([]);
    });
  });

  describe('forfeit', () => {
    it('is a defeat when the last player leaves', () => {
      let s = start(['solo']);
      s = run(s, 'solo', 'forfeit');
      expect(s.result).toBe('defeat');
    });

    it('hands the clock on when the player on the clock leaves', () => {
      let s = start(['a', 'b']);
      s = run(s, 'a', 'forfeit');
      expect(s.playerOrder[s.currentTurnIndex]).toBe('b');
      expect(s.wave).toBe(1);
      expect(engine.isGameOver(s)).toBe(false);
    });

    it('does not skip a pending player when someone who already ended leaves', () => {
      let s = start(['a', 'b', 'c']);
      s = run(s, 'a', 'end_turn');
      s = run(s, 'b', 'end_turn');
      expect(s.playerOrder[s.currentTurnIndex]).toBe('c');
      s = run(s, 'a', 'forfeit');
      // c has not played yet, so the wave must not have run.
      expect(s.wave).toBe(1);
      expect(s.playerOrder[s.currentTurnIndex]).toBe('c');
      s = run(s, 'c', 'end_turn');
      expect(s.wave).toBe(2);
    });

    it('resolves the wave when the only pending player leaves', () => {
      let s = start(['a', 'b']);
      s = run(s, 'a', 'end_turn');
      s = run(s, 'b', 'forfeit');
      expect(s.wave).toBe(2);
      expect(s.playerOrder[s.currentTurnIndex]).toBe('a');
    });
  });

  describe('config and actions', () => {
    it('validates modes and AI difficulty', () => {
      expect(engine.validateConfig({ options: { mode: 'quick' } })).toBe(true);
      expect(engine.validateConfig({ options: { mode: 'endless' } })).toBe(
        false,
      );
      expect(engine.validateConfig({ options: { aiDifficulty: 'nope' } })).toBe(
        false,
      );
    });

    it('exposes build actions only to the player on the clock', () => {
      const s = start();
      expect(engine.getAvailableActions(s, 'a')).toContain('place_tower');
      expect(engine.getAvailableActions(s, 'b')).toEqual(['forfeit']);
    });

    it('rejects unknown actions', () => {
      const s = start();
      expect(engine.validateAction(s, 'cheat', ctx('a'))).toBe(false);
      expect(engine.executeAction(s, 'cheat', ctx('a')).success).toBe(false);
    });

    it('does not mutate the input state', () => {
      const s = start();
      const snapshot = JSON.stringify(s);
      run(s, 'a', 'place_tower', { type: 'arrow', ...freeCell() });
      expect(JSON.stringify(s)).toBe(snapshot);
    });
  });
});
