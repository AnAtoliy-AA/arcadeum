/**
 * Server-side plausibility rules for client-reported solo results.
 * The client attests everything, so anything that could not come from a
 * real finished game is rejected before it can mint XP, rating or
 * leaderboard rows (security review H1).
 */
export interface SoloRecordInput {
  gameId: string;
  difficulty: string;
  score: number;
  moves: number;
  durationMs: number;
  result: 'won' | 'lost' | 'draw';
  sessionId: string;
  timestamp: number;
}

export const SOLO_MAX_RECORDS_PER_SYNC = 100;
export const SOLO_MIN_DURATION_MS = 2_000;
export const SOLO_MAX_DURATION_MS = 6 * 60 * 60 * 1000;
export const SOLO_MAX_SCORE = 10_000_000;
export const SOLO_MAX_MOVES = 100_000;
export const SOLO_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
export const SOLO_FUTURE_SKEW_MS = 5 * 60 * 1000;
/** Max XP-awarding solo sessions per user, per game, per UTC day. */
export const SOLO_MAX_XP_SESSIONS_PER_GAME_DAY = 60;
/** Max XP-awarding solo sessions per user per UTC day across all games. */
export const SOLO_MAX_XP_SESSIONS_PER_DAY = 200;

const ID_PATTERN = /^[A-Za-z0-9_.:-]{1,128}$/;

function inRange(n: number, min: number, max: number): boolean {
  return Number.isFinite(n) && n >= min && n <= max;
}

export function isPlausibleSoloRecord(
  r: SoloRecordInput,
  now: number = Date.now(),
): boolean {
  return (
    ID_PATTERN.test(r.gameId) &&
    ID_PATTERN.test(r.difficulty) &&
    inRange(r.score, 0, SOLO_MAX_SCORE) &&
    inRange(r.moves, 0, SOLO_MAX_MOVES) &&
    inRange(r.durationMs, SOLO_MIN_DURATION_MS, SOLO_MAX_DURATION_MS) &&
    inRange(r.timestamp, now - SOLO_MAX_AGE_MS, now + SOLO_FUTURE_SKEW_MS)
  );
}

export function startOfUtcDay(now: number = Date.now()): number {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}
