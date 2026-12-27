import { describe, expect, it } from 'vitest';
import { setCellValue, toggleNote } from './engine';
import { describeSudokuChange } from './announcement';
import { emptyNotes } from '../types';
import type { SudokuState } from '../types';

const SOLUTION = [
  5, 3, 4, 6, 7, 8, 9, 1, 2, 6, 7, 2, 1, 9, 5, 3, 4, 8, 1, 9, 8, 3, 4, 2, 5, 6,
  7, 8, 5, 9, 7, 6, 1, 4, 2, 3, 4, 2, 6, 8, 5, 3, 7, 9, 1, 7, 1, 3, 9, 2, 4, 8,
  5, 6, 9, 6, 1, 5, 3, 7, 2, 8, 4, 2, 8, 7, 4, 1, 9, 6, 3, 5, 3, 4, 5, 2, 8, 6,
  1, 7, 9,
];

function game(): SudokuState {
  const givens = SOLUTION.map((v, i) => (i < 2 ? 0 : v));
  return {
    difficulty: 'easy',
    solution: SOLUTION,
    givens,
    cells: [...givens],
    notes: emptyNotes(),
    status: 'playing',
    mistakes: 0,
  };
}

describe('describeSudokuChange', () => {
  it('is silent for a first render or an identical state', () => {
    const g = game();
    expect(describeSudokuChange(null, g, null)).toBeNull();
    expect(describeSudokuChange(g, g, 0)).toBeNull();
  });

  it('announces a placed digit with 1-based row and column', () => {
    const g = game();
    expect(describeSudokuChange(g, setCellValue(g, 1, 3), 1)).toEqual({
      key: 'valueSet',
      vars: { row: 1, col: 2, value: 3 },
    });
  });

  it('announces a cleared cell', () => {
    const g = setCellValue(game(), 1, 3);
    expect(describeSudokuChange(g, setCellValue(g, 1, 0), 1)).toEqual({
      key: 'valueCleared',
      vars: { row: 1, col: 2 },
    });
  });

  it('announces a rejected entry at the selected cell', () => {
    const g = game();
    expect(describeSudokuChange(g, setCellValue(g, 1, 9), 1)).toEqual({
      key: 'mistake',
      vars: { row: 1, col: 2, count: 1 },
    });
  });

  it('announces notes added and removed', () => {
    const g = game();
    const withNote = toggleNote(g, 0, 5);
    expect(describeSudokuChange(g, withNote, 0)).toEqual({
      key: 'noteAdded',
      vars: { row: 1, col: 1, value: 5 },
    });
    expect(
      describeSudokuChange(withNote, toggleNote(withNote, 0, 5), 0),
    ).toEqual({ key: 'noteRemoved', vars: { row: 1, col: 1, value: 5 } });
  });

  it('announces the solved puzzle', () => {
    const g = setCellValue(game(), 0, 5);
    expect(describeSudokuChange(g, setCellValue(g, 1, 3), 1)?.key).toBe('won');
  });

  it('is silent when a different puzzle replaces the board', () => {
    const other = { ...game(), givens: SOLUTION.map(() => 0) };
    expect(describeSudokuChange(game(), other, null)).toBeNull();
  });
});
