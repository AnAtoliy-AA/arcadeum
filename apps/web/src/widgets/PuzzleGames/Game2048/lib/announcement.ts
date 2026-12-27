import { GRID_SIZE, WIN_TILE } from '../types';
import type { Direction, GameStatus } from '../types';
import { extractLine } from './engine';

export type Game2048AnnouncementKey =
  'slid' | 'merged' | 'mergedMany' | 'blocked' | 'reached' | 'lost';

export interface Game2048Announcement {
  key: Game2048AnnouncementKey;
  /** Numeric values for the sentence; `direction` is localized by the caller. */
  vars: Record<string, number>;
  direction: Direction;
}

interface Snapshot {
  grid: number[];
  score: number;
  status: GameStatus;
}

/** Values of the pairs that merge when `grid` slides in `direction`. */
export function mergedPairs(grid: number[], direction: Direction): number[] {
  const merged: number[] = [];
  for (let position = 0; position < GRID_SIZE; position += 1) {
    const tiles = extractLine(grid, direction, position).filter((v) => v !== 0);
    for (let i = 0; i + 1 < tiles.length; i += 1) {
      if (tiles[i] === tiles[i + 1]) {
        merged.push(tiles[i] * 2);
        i += 1;
      }
    }
  }
  return merged;
}

/**
 * Describes one move for the screen-reader live region ("Merged 8 and 8,
 * score 120"). Computed on the client from the board before the move and the
 * state after it; the engine and store are untouched.
 */
export function describeMove(
  before: Snapshot,
  direction: Direction,
  after: Snapshot,
): Game2048Announcement {
  const score = after.score;
  if (after.grid === before.grid) {
    return { key: 'blocked', vars: {}, direction };
  }
  if (after.status === 'lost' && before.status !== 'lost') {
    return { key: 'lost', vars: { score }, direction };
  }
  if (before.status !== 'won' && after.status === 'won') {
    return { key: 'reached', vars: { tile: WIN_TILE, score }, direction };
  }
  const pairs = mergedPairs(before.grid, direction);
  if (pairs.length === 1) {
    const half = pairs[0] / 2;
    return {
      key: 'merged',
      vars: { a: half, b: half, score },
      direction,
    };
  }
  if (pairs.length > 1) {
    return {
      key: 'mergedMany',
      vars: { count: pairs.length, max: Math.max(...pairs), score },
      direction,
    };
  }
  return { key: 'slid', vars: { score }, direction };
}
