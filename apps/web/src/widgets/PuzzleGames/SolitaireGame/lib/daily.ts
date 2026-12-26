import type { DrawMode, SolitaireState } from '../types';
import { deal } from './engine';

/** 32-bit string hash (xmur3) used to turn a text seed into a number seed. */
function hashSeed(text: string): number {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Deterministic random number generator (mulberry32). The same seed text
 * always yields the same sequence, on every device and runtime.
 */
export function createSeededRng(seed: string): () => number {
  let state = hashSeed(seed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** UTC calendar day as `YYYY-MM-DD`, so every player shares the same day key. */
export function utcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/** The shared deal for one UTC day. Same date, same deck, for everyone. */
export function dealDaily(
  dateKey: string = utcDateKey(),
  drawMode: DrawMode = 'draw1',
): SolitaireState {
  const state = deal(createSeededRng(`solitaire-daily-${dateKey}`), drawMode);
  return { ...state, dailyDate: dateKey };
}

/**
 * Leaderboard board for a game. Draw 1 random deals keep the original
 * `default` board so existing scores stay where they were; Draw 3 and each
 * daily deal get their own boards so harder or different deals never mix.
 */
export function leaderboardDifficulty(
  game: Pick<SolitaireState, 'drawMode' | 'dailyDate'>,
): string {
  const suffix = game.drawMode === 'draw3' ? '-draw3' : '';
  if (game.dailyDate) return `daily-${game.dailyDate}${suffix}`;
  return game.drawMode === 'draw3' ? 'draw3' : 'default';
}
