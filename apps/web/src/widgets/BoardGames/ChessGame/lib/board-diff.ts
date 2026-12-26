import type { Board, ChessPiece } from '../types';

/** A piece that moved between two board snapshots. Coordinates are board array indices. */
export interface PieceSlide {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
}

const sameKind = (a: ChessPiece | null, b: ChessPiece | null): boolean =>
  !!a && !!b && a.type === b.type && a.color === b.color;

/**
 * Pairs each newly occupied square with the nearest vacated square holding the
 * same piece, so two knights (or castling's king + rook) resolve correctly.
 * Promotions and captures-by-replacement produce no slide for the changed piece.
 */
export function diffBoardMoves(prev: Board, next: Board): PieceSlide[] {
  const vacated: { row: number; col: number; piece: ChessPiece }[] = [];
  const arrived: { row: number; col: number; piece: ChessPiece }[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const before = prev[r]?.[c] ?? null;
      const after = next[r]?.[c] ?? null;
      if (sameKind(before, after)) continue;
      if (before) vacated.push({ row: r, col: c, piece: before });
      if (after) arrived.push({ row: r, col: c, piece: after });
    }
  }

  // Unreasonably large diffs are a position jump (reset, history jump), not a move.
  if (arrived.length > 2) return [];

  const slides: PieceSlide[] = [];
  for (const dest of arrived) {
    let bestIdx = -1;
    let bestDist = Infinity;
    vacated.forEach((src, idx) => {
      if (!sameKind(src.piece, dest.piece)) return;
      const dist = Math.max(
        Math.abs(src.row - dest.row),
        Math.abs(src.col - dest.col),
      );
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    if (bestIdx === -1) continue;
    const [src] = vacated.splice(bestIdx, 1);
    slides.push({
      fromRow: src.row,
      fromCol: src.col,
      toRow: dest.row,
      toCol: dest.col,
    });
  }
  return slides;
}
