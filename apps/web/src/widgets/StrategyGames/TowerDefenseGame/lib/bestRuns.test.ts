import { describe, it, expect, beforeEach } from 'vitest';
import { bestRunKey, isBetterRun, readBestRun, recordRun } from './bestRuns';

describe('bestRuns', () => {
  beforeEach(() => window.localStorage.clear());

  it('keys runs by mode and difficulty', () => {
    expect(bestRunKey('classic', 'hard')).toBe('classic:hard');
  });

  it('prefers more waves, then more kills', () => {
    expect(isBetterRun({ waves: 5, kills: 1 }, { waves: 4, kills: 99 })).toBe(
      true,
    );
    expect(isBetterRun({ waves: 4, kills: 10 }, { waves: 4, kills: 9 })).toBe(
      true,
    );
    expect(isBetterRun({ waves: 4, kills: 9 }, { waves: 4, kills: 9 })).toBe(
      false,
    );
    expect(isBetterRun({ waves: 0, kills: 3 }, null)).toBe(false);
  });

  it('saves a first run and only replaces it with a better one', () => {
    const first = recordRun('classic:normal', { waves: 6, kills: 100 }, 1);
    expect(first.isNewBest).toBe(true);
    expect(readBestRun('classic:normal')?.waves).toBe(6);
    const worse = recordRun('classic:normal', { waves: 3, kills: 500 }, 2);
    expect(worse.isNewBest).toBe(false);
    expect(worse.best?.waves).toBe(6);
    const better = recordRun('classic:normal', { waves: 9, kills: 1 }, 3);
    expect(better.isNewBest).toBe(true);
    expect(better.previous?.waves).toBe(6);
  });

  it('keeps each difficulty separate', () => {
    recordRun('classic:easy', { waves: 12, kills: 1 });
    expect(readBestRun('classic:hard')).toBeNull();
  });

  it('survives corrupted storage', () => {
    window.localStorage.setItem('arcadeum:td:best-runs', '{nope');
    expect(readBestRun('classic:normal')).toBeNull();
    expect(recordRun('classic:normal', { waves: 2, kills: 2 }).isNewBest).toBe(
      true,
    );
  });
});
