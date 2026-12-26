import type { Board, ChessMove, PieceColor, PieceType } from '../types';

export const PIECE_VALUES: Record<PieceType, number> = {
  pawn: 1,
  knight: 3,
  bishop: 3,
  rook: 5,
  queen: 9,
  king: 0,
};

const STARTING_COUNTS: Record<PieceType, number> = {
  pawn: 8,
  knight: 2,
  bishop: 2,
  rook: 2,
  queen: 1,
  king: 1,
};

/** Display order: most valuable first. */
export const CAPTURE_ORDER: readonly PieceType[] = [
  'queen',
  'rook',
  'bishop',
  'knight',
  'pawn',
];

export interface CapturedGroup {
  type: PieceType;
  count: number;
}

export interface MaterialSummary {
  /** Opponent pieces this side has taken off the board, best first. */
  captured: CapturedGroup[];
  /**
   * Material lead for this side in pawns, from what is on the board, so a
   * promotion counts. Negative when behind.
   */
  diff: number;
}

type Counts = Record<PieceType, number>;

const emptyCounts = (): Counts => ({
  pawn: 0,
  knight: 0,
  bishop: 0,
  rook: 0,
  queen: 0,
  king: 0,
});

/**
 * Works out what each side has lost by comparing the board with the pieces it
 * should hold, where "should hold" accounts for promotions: a pawn that
 * promotes to a queen is not a lost pawn, and the extra queen is not "new"
 * material the opponent failed to capture.
 */
export function computeMaterial(
  board: Board,
  moveHistory: readonly ChessMove[],
  color: PieceColor,
): MaterialSummary {
  const onBoard: Record<PieceColor, Counts> = {
    white: emptyCounts(),
    black: emptyCounts(),
  };
  for (const row of board) {
    for (const piece of row) {
      if (piece) onBoard[piece.color][piece.type]++;
    }
  }

  const promotedTo: Record<PieceColor, Counts> = {
    white: emptyCounts(),
    black: emptyCounts(),
  };
  for (const move of moveHistory) {
    if (move.promotion) promotedTo[move.piece.color][move.promotion]++;
  }

  const lost = (side: PieceColor, type: PieceType): number => {
    const promotions = promotedTo[side];
    const promotedAway =
      type === 'pawn'
        ? promotions.knight +
          promotions.bishop +
          promotions.rook +
          promotions.queen
        : 0;
    const expected = STARTING_COUNTS[type] + promotions[type] - promotedAway;
    return Math.max(0, expected - onBoard[side][type]);
  };

  const opponent: PieceColor = color === 'white' ? 'black' : 'white';
  const boardValue = (side: PieceColor): number =>
    CAPTURE_ORDER.reduce(
      (sum, type) => sum + onBoard[side][type] * PIECE_VALUES[type],
      0,
    );

  const captured: CapturedGroup[] = [];
  for (const type of CAPTURE_ORDER) {
    const takenFromOpponent = lost(opponent, type);
    if (takenFromOpponent > 0)
      captured.push({ type, count: takenFromOpponent });
  }
  return { captured, diff: boardValue(color) - boardValue(opponent) };
}
