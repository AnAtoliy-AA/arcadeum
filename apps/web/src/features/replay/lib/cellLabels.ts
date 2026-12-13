const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** Go skips the letter I. */
const GO_LETTERS = 'ABCDEFGHJKLMNOPQRSTUVWXYZ';

/** A1 = top-left (tic-tac-toe, sea battle). */
export function gridLabel(row: number, col: number): string {
  return `${LETTERS[col] ?? '?'}${row + 1}`;
}

/** Algebraic square, row 0 = rank 8 (chess, checkers). */
export function squareLabel(row: number, col: number, size = 8): string {
  return `${LETTERS[col]?.toLowerCase() ?? '?'}${size - row}`;
}

/** Go coordinates, row 0 = top line. */
export function goLabel(row: number, col: number, size: number): string {
  return `${GO_LETTERS[col] ?? '?'}${size - row}`;
}

export function goColumnLetters(size: number): string[] {
  return GO_LETTERS.slice(0, size).split('');
}

export function gridColumnLetters(size: number): string[] {
  return LETTERS.slice(0, size).split('');
}
