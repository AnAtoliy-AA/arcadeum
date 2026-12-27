import type { MinesweeperState } from '../types';

export type MinesweeperAnnouncementKey =
  | 'revealedNumber'
  | 'revealedEmpty'
  | 'revealedMany'
  | 'flagPlaced'
  | 'flagRemoved'
  | 'won'
  | 'lost';

export interface MinesweeperAnnouncement {
  key: MinesweeperAnnouncementKey;
  vars: Record<string, number>;
}

/**
 * Describes what changed between two boards for the screen-reader live
 * region. Derived on the client from the state diff, so the engine and store
 * stay untouched. Returns null for a fresh board, an undo or a no-op.
 */
export function describeMinesweeperChange(
  prev: MinesweeperState | null,
  next: MinesweeperState,
): MinesweeperAnnouncement | null {
  if (!prev || prev === next) return null;
  // A different board (new game, other difficulty) is not a move.
  if (
    prev.difficulty !== next.difficulty ||
    prev.cells.length !== next.cells.length
  ) {
    return null;
  }
  if (prev.status === 'playing' && next.status === 'won') {
    return { key: 'won', vars: {} };
  }
  if (prev.status === 'playing' && next.status === 'lost') {
    return { key: 'lost', vars: {} };
  }
  const left = Math.max(next.mineCount - next.flagCount, 0);
  if (next.flagCount > prev.flagCount) {
    return { key: 'flagPlaced', vars: { left } };
  }
  if (next.flagCount < prev.flagCount) {
    return { key: 'flagRemoved', vars: { left } };
  }
  const delta = next.revealedCount - prev.revealedCount;
  if (delta === 1) {
    const index = next.cells.findIndex(
      (cell, i) =>
        cell.state === 'revealed' && prev.cells[i]?.state !== 'revealed',
    );
    const adjacent = next.cells[index]?.adjacent ?? 0;
    return adjacent > 0
      ? { key: 'revealedNumber', vars: { count: adjacent } }
      : { key: 'revealedEmpty', vars: {} };
  }
  if (delta > 1) {
    return { key: 'revealedMany', vars: { count: delta } };
  }
  return null;
}
