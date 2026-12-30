import type { CellValue, TicTacToePlayer } from '../types';

export interface PlacedMark {
  /** Row relative to the board origin (0-based). */
  row: number;
  col: number;
  /** Owner id (player id, or team id in team mode). */
  owner: string;
}

interface BoardView {
  board: CellValue[][];
  origin: { row: number; col: number };
}

/**
 * Finds the single mark that appears in `next` but not in `prev`, comparing by
 * origin-relative coordinates so the infinity board growing does not look like
 * a move. Returns null when nothing or several marks changed (e.g. first load
 * or a reconnect), so we never announce a wrong move.
 */
export function findPlacedMark(
  prev: BoardView | null,
  next: BoardView,
): PlacedMark | null {
  if (!prev) return null;
  const before = new Set<string>();
  prev.board.forEach((r, ri) =>
    r.forEach((c, ci) => {
      if (c) before.add(`${ri - prev.origin.row}:${ci - prev.origin.col}`);
    }),
  );
  const added: PlacedMark[] = [];
  next.board.forEach((r, ri) =>
    r.forEach((c, ci) => {
      const row = ri - next.origin.row;
      const col = ci - next.origin.col;
      if (c && !before.has(`${row}:${col}`)) added.push({ row, col, owner: c });
    }),
  );
  return added.length === 1 ? added[0] : null;
}

/** Chess-style cell name: column letter + 1-based row ("B2"). */
export function cellName(row: number, col: number): string {
  if (col >= 0 && col < 26) return `${String.fromCharCode(65 + col)}${row + 1}`;
  return `${row + 1},${col + 1}`;
}

export function markFor(
  owner: string,
  players: TicTacToePlayer[],
): string | null {
  return players.find((p) => p.playerId === owner)?.symbol ?? null;
}
