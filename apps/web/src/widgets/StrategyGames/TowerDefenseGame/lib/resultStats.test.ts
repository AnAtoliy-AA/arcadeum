import { describe, it, expect } from 'vitest';
import { buildResultStats, wavesSurvived } from './resultStats';
import type { TowerDefenseClientState } from '../types';

const state = (over: Partial<TowerDefenseClientState>) =>
  ({
    result: 'defeat',
    totalWaves: 12,
    lastWave: { wave: 5 },
    players: [],
    options: { mode: 'classic' },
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

  it('adds defeated enemies, gold spent and the best run', () => {
    const snap = state({
      enemiesDefeated: 77,
      options: { difficulty: 'hard' } as never,
      players: [] as never,
    });
    const rows = buildResultStats(
      snap,
      { towersBuilt: 2, kills: 5, goldSpent: 310 },
      (k, p) => (p ? `${k}|${JSON.stringify(p)}` : k),
      { waves: 9, isNew: true },
    ).customStats;
    expect(rows.find((r) => r.id === 'defeated')?.value).toBe(77);
    expect(rows.find((r) => r.id === 'gold')?.value).toBe(310);
    const best = rows.find((r) => r.id === 'best');
    expect(best?.label).toContain('newBest');
    expect(String(best?.value)).toContain('"waves":9');
  });

  it('omits the best run row when there is none', () => {
    const rows = buildResultStats(
      state({ players: [] as never }),
      null,
      (k) => k,
    ).customStats;
    expect(rows.some((r) => r.id === 'best')).toBe(false);
  });
});
