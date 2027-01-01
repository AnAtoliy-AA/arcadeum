import type { TowerDefenseDifficulty, TowerDefenseMode } from '../types';

const STORAGE_KEY = 'arcadeum:td:best-runs';

export interface BestRun {
  /** Waves survived in the run. */
  waves: number;
  /** Enemies the team defeated in the run. */
  kills: number;
  at: number;
}

type BestRuns = Record<string, BestRun>;

export const bestRunKey = (
  mode: TowerDefenseMode,
  difficulty: TowerDefenseDifficulty,
): string => `${mode}:${difficulty}`;

function load(): BestRuns {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as BestRuns) : {};
  } catch {
    return {};
  }
}

export function readBestRun(key: string): BestRun | null {
  const run = load()[key];
  return run && Number.isFinite(run.waves) ? run : null;
}

/** A run is better with more waves survived, then more enemies defeated. */
export function isBetterRun(
  next: Pick<BestRun, 'waves' | 'kills'>,
  best: Pick<BestRun, 'waves' | 'kills'> | null,
): boolean {
  if (!best) return next.waves > 0;
  return (
    next.waves > best.waves ||
    (next.waves === best.waves && next.kills > best.kills)
  );
}

export interface RecordResult {
  isNewBest: boolean;
  /** The best run before this one, if any. */
  previous: BestRun | null;
  best: BestRun | null;
}

/** Saves the run when it beats the stored best for this mode and difficulty. */
export function recordRun(
  key: string,
  run: Pick<BestRun, 'waves' | 'kills'>,
  now: number = Date.now(),
): RecordResult {
  const previous = readBestRun(key);
  if (!isBetterRun(run, previous)) {
    return { isNewBest: false, previous, best: previous };
  }
  const best: BestRun = { ...run, at: now };
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...load(), [key]: best }),
    );
  } catch {
    // Storage can be blocked; the result screen still shows this run.
  }
  return { isNewBest: true, previous, best };
}
