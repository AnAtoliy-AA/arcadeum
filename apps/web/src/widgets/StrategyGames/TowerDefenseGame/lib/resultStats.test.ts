import { describe, it, expect } from 'vitest';
import { buildResultStats, wavesSurvived } from './resultStats';
import type { TowerDefenseClientState } from '../types';

const state = (over: Partial<TowerDefenseClientState>) =>
  ({
    result: 'defeat',
    totalWaves: 12,
    lastWave: { wave: 5 },
    ...over,
  }) as TowerDefenseClientState;

describe('resultStats', () => {
  it('counts every wave on a win and the finished ones on a loss', () => {
    expect(wavesSurvived(state({ result: 'victory' }))).toBe(12);
    expect(wavesSurvived(state({}))).toBe(4);
    expect(wavesSurvived(state({ lastWave: null }))).toBe(0);
  });

  it('shows endless runs without a total', () => {
    const rows = buildResultStats(
      state({
        totalWaves: 0,
        result: 'victory',
        lastWave: { wave: 15 } as never,
      }),
      { towersBuilt: 3, kills: 40 },
      (k) => k,
    ).customStats;
    expect(rows[0].value).toBe(14);
    expect(rows[1].value).toBe(3);
    expect(rows[2].value).toBe(40);
  });
});
