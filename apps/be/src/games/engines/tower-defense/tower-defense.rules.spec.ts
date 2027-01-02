import { TowerDefenseEngine } from './tower-defense.engine';
import {
  BASE_HEALTH,
  DIFFICULTY_SETTINGS,
  ENDLESS_WIN_WAVES,
  RULES_VERSION,
  START_GOLD,
} from './tower-defense.constants';
import type { TowerDefenseState } from './tower-defense.types';

const ctx = (userId: string) => ({
  userId,
  roomId: 'r1',
  sessionId: 's1',
  timestamp: new Date(),
});

describe('Tower Defense difficulty, endless, targeting and stats', () => {
  const engine = new TowerDefenseEngine();
  const start = (options: Record<string, unknown> = {}): TowerDefenseState => {
    const s = engine.initializeState(['a'], {
      options: { theme: 'adventure', mode: 'classic', ...options },
    });
    s.currentTurnIndex = 0;
    return s;
  };
  const run = (
    s: TowerDefenseState,
    action: string,
    payload?: unknown,
  ): TowerDefenseState => {
    const r = engine.executeAction(s, action, ctx('a'), payload);
    if (!r.success) throw new Error(`${action} failed: ${r.error}`);
    return r.state!;
  };

  it('Normal keeps the original economy; Easy and Hard change it', () => {
    const normal = start();
    expect(normal.players[0].gold).toBe(START_GOLD);
    expect(normal.baseHealth).toBe(BASE_HEALTH);
    const easy = start({ difficulty: 'easy' });
    expect(easy.players[0].gold).toBe(DIFFICULTY_SETTINGS.easy.startGold);
    expect(easy.baseHealth).toBe(DIFFICULTY_SETTINGS.easy.baseHealth);
    const hard = start({ difficulty: 'hard' });
    expect(hard.players[0].gold).toBeLessThan(START_GOLD);
    expect(hard.baseHealth).toBeLessThan(BASE_HEALTH);
  });

  it('rooms without a difficulty play as Normal', () => {
    const s = engine.initializeState(['a'], {
      options: { theme: 'adventure', mode: 'quick' },
    });
    expect(s.players[0].gold).toBe(START_GOLD);
  });

  it('validates the difficulty option', () => {
    expect(
      engine.validateConfig({
        options: { difficulty: 'hard', mode: 'endless' },
      }),
    ).toBe(true);
    expect(
      engine.validateConfig({ options: { difficulty: 'nightmare' } }),
    ).toBe(false);
  });

  it('stamps waves with the ruleset and difficulty', () => {
    let s = start({ difficulty: 'hard', mode: 'quick' });
    s = run(s, 'end_turn');
    expect(s.lastWave?.rules).toBe(RULES_VERSION);
    expect(s.lastWave?.difficulty).toBe('hard');
  });

  it('tracks gold spent and enemies defeated', () => {
    let s = start({ mode: 'quick' });
    s = run(s, 'place_tower', { type: 'arrow', x: 4, y: 2 });
    expect(s.players[0].goldSpent).toBe(40);
    s = run(s, 'upgrade_tower', { towerId: 1 });
    expect(s.players[0].goldSpent).toBe(40 + 30);
    s = run(s, 'end_turn');
    expect(s.enemiesDefeated).toBe(s.lastWave?.killed);
  });

  it('lets the owner change a tower target mode, and rejects junk', () => {
    let s = start();
    s = run(s, 'place_tower', { type: 'arrow', x: 4, y: 2 });
    s = run(s, 'set_target', { towerId: 1, target: 'strongest' });
    expect(s.towers[0].target).toBe('strongest');
    expect(
      engine.validateAction(s, 'set_target', ctx('a'), {
        towerId: 1,
        target: 'nearest-ish',
      }),
    ).toBe(false);
    expect(
      engine.validateAction(s, 'set_target', ctx('a'), {
        towerId: 99,
        target: 'first',
      }),
    ).toBe(false);
  });

  it('endless mode has no last wave and ends when the base falls', () => {
    let s = start({ mode: 'endless' });
    expect(s.totalWaves).toBe(0);
    let guard = 0;
    while (!engine.isGameOver(s) && guard++ < 100) s = run(s, 'end_turn');
    expect(engine.isGameOver(s)).toBe(true);
    // No defenders at all: the run is short, so it counts as a defeat.
    expect(s.wave).toBeLessThan(ENDLESS_WIN_WAVES);
    expect(s.result).toBe('defeat');
  });

  it('an endless run that lasts long enough counts as a win', () => {
    let s = start({ mode: 'endless' });
    s.wave = ENDLESS_WIN_WAVES + 1;
    s.baseHealth = 1;
    s = run(s, 'end_turn');
    expect(engine.isGameOver(s)).toBe(true);
    expect(s.result).toBe('victory');
  });
});
