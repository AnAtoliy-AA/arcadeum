import { describe, expect, it } from 'vitest';
import { TowerDefenseEngine } from '@arcadeum/games-core/games/tower-defense/tower-defense.engine';
import type { TowerDefenseClientState } from '../types';
import { diffTowerDefense } from './announcements';

const ME = 'user-1';
const BOT = 'bot-2';
const engine = new TowerDefenseEngine();
const ctx = (userId: string) => ({
  userId,
  roomId: 'r',
  sessionId: 's',
  timestamp: new Date(),
});

function start(): TowerDefenseClientState {
  const s = engine.initializeState([ME, BOT], {
    options: { theme: 'adventure', mode: 'quick' },
  });
  s.currentTurnIndex = 0;
  s.roundStarterIndex = 0;
  return { ...s, logs: [] };
}

function run(
  state: TowerDefenseClientState,
  userId: string,
  action: string,
  payload?: unknown,
): TowerDefenseClientState {
  const r = engine.executeAction(state, action, ctx(userId), payload);
  if (!r.success || !r.state) throw new Error(r.error ?? 'action failed');
  return { ...r.state, logs: [] };
}

describe('diffTowerDefense', () => {
  it('announces nothing for an identical snapshot', () => {
    const s = start();
    expect(diffTowerDefense(s, s, ME)).toEqual([]);
  });

  it('announces my new tower, its upgrade and its sale', () => {
    const s0 = start();
    const s1 = run(s0, ME, 'place_tower', { type: 'arrow', x: 2, y: 2 });
    const built = diffTowerDefense(s0, s1, ME);
    expect(built).toHaveLength(1);
    expect(built[0]).toMatchObject({ kind: 'towerBuilt' });

    const s2 = run(s1, ME, 'upgrade_tower', { towerId: s1.towers[0].id });
    expect(diffTowerDefense(s1, s2, ME)).toEqual([
      expect.objectContaining({ kind: 'towerUpgraded' }),
    ]);

    const s3 = run(s2, ME, 'sell_tower', { towerId: s1.towers[0].id });
    expect(diffTowerDefense(s2, s3, ME)).toEqual([
      expect.objectContaining({ kind: 'towerSold' }),
    ]);
  });

  it("does not announce a teammate's builds to me", () => {
    const s0 = start();
    const s1 = run(s0, ME, 'end_turn');
    const s2 = run(s1, BOT, 'place_tower', { type: 'arrow', x: 2, y: 2 });
    expect(diffTowerDefense(s1, s2, ME)).toEqual([]);
  });

  it('announces the wave result once the last player ends the round', () => {
    const s0 = start();
    const s1 = run(s0, ME, 'end_turn');
    const s2 = run(s1, BOT, 'end_turn');
    const out = diffTowerDefense(s1, s2, ME);
    expect(out).toEqual([
      expect.objectContaining({ kind: 'waveResult', wave: 1 }),
    ]);
  });

  it('announces defeat when the base falls', () => {
    const s0 = start();
    const lost = {
      ...s0,
      result: 'defeat' as const,
      phase: 'game_over' as const,
    };
    expect(diffTowerDefense(s0, lost, ME)).toEqual([{ kind: 'lost' }]);
    const won = { ...s0, result: 'victory' as const };
    expect(diffTowerDefense(s0, won, ME)).toEqual([{ kind: 'won' }]);
  });
});
