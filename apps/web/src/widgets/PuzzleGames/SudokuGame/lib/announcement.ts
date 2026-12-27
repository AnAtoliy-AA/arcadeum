import { colOf, rowOf } from '../types';
import type { SudokuState } from '../types';

export type SudokuAnnouncementKey =
  'valueSet' | 'valueCleared' | 'noteAdded' | 'noteRemoved' | 'mistake' | 'won';

export interface SudokuAnnouncement {
  key: SudokuAnnouncementKey;
  vars: Record<string, number>;
}

function at(index: number) {
  return { row: rowOf(index) + 1, col: colOf(index) + 1 };
}

function sameGivens(a: SudokuState, b: SudokuState): boolean {
  return a.givens.every((value, i) => value === b.givens[i]);
}

/**
 * Describes what changed between two boards for the screen-reader live
 * region ("Row 2 column 4 set to 7", "Puzzle solved"). Derived on the client
 * from the state diff. `selected` is only used to place a rejected entry,
 * which changes the mistake counter but no cell. Returns null for a new
 * puzzle or when nothing worth saying changed.
 */
export function describeSudokuChange(
  prev: SudokuState | null,
  next: SudokuState,
  selected: number | null,
): SudokuAnnouncement | null {
  if (!prev || prev === next || !sameGivens(prev, next)) return null;
  if (prev.status === 'playing' && next.status === 'won') {
    return { key: 'won', vars: {} };
  }
  const changed = next.cells.flatMap((value, i) =>
    value !== prev.cells[i] ? [i] : [],
  );
  if (changed.length === 1) {
    const index = changed[0];
    const value = next.cells[index];
    return value === 0
      ? { key: 'valueCleared', vars: at(index) }
      : { key: 'valueSet', vars: { ...at(index), value } };
  }
  if (changed.length > 1) return null;
  if (next.mistakes > prev.mistakes) {
    return {
      key: 'mistake',
      vars: {
        ...(selected === null ? { row: 0, col: 0 } : at(selected)),
        count: next.mistakes,
      },
    };
  }
  const noteCells = next.notes.flatMap((notes, i) =>
    notes.length !== (prev.notes[i]?.length ?? 0) ? [i] : [],
  );
  if (noteCells.length === 1) {
    const index = noteCells[0];
    const before = prev.notes[index] ?? [];
    const after = next.notes[index];
    if (after.length === before.length + 1) {
      const value = after.find((d) => !before.includes(d));
      if (value !== undefined) {
        return { key: 'noteAdded', vars: { ...at(index), value } };
      }
    } else if (after.length === before.length - 1) {
      const value = before.find((d) => !after.includes(d));
      if (value !== undefined) {
        return { key: 'noteRemoved', vars: { ...at(index), value } };
      }
    }
  }
  return null;
}
