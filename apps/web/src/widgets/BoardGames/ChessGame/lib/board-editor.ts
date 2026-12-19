import type { Board } from '@arcadeum/games-core/games/chess/chess.types';
import type {
  PieceColor,
  PieceType,
} from '@arcadeum/games-core/games/chess/chess.constants';
import { parseFen } from '@arcadeum/games-core/games/chess/chess.board';
import { INITIAL_FEN } from './fen-state';

/**
 * Lowercase FEN letter per piece. Not `type.charAt(0)`: "king" and "knight"
 * both start with "k", which used to write every knight as a king.
 */
const FEN_LETTER: Record<PieceType, string> = {
  king: 'k',
  queen: 'q',
  rook: 'r',
  bishop: 'b',
  knight: 'n',
  pawn: 'p',
};

export const PRESET_POSITIONS = [
  { id: 'start', fen: INITIAL_FEN },
  {
    id: 'sicilian',
    fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
  },
  {
    id: 'kingsGambit',
    fen: 'rnbqkbnr/pppp1ppp/8/4P3/5p2/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3',
  },
  {
    id: 'ruyLopez',
    fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
  },
  {
    id: 'queensGambit',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2',
  },
  { id: 'kqVsK', fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1' },
  { id: 'rookEndgame', fen: '4k3/8/8/8/8/8/4R3/4K3 w - - 0 1' },
  { id: 'bishopVsKnight', fen: '4k3/8/8/4B3/8/8/8/4K3 w - - 0 1' },
] as const;

export function parseEditorFen(fen: string): {
  board: Board;
  turn: PieceColor;
  castling: Record<string, boolean>;
  ep: string;
} | null {
  try {
    const parts = fen.split(' ');
    const board = parseFen(fen);
    const turn = (parts[1] ?? 'w') === 'w' ? 'white' : 'black';
    const castling = parts[2] ?? '-';
    return {
      board,
      turn,
      castling: {
        whiteKingSide: castling.includes('K'),
        whiteQueenSide: castling.includes('Q'),
        blackKingSide: castling.includes('k'),
        blackQueenSide: castling.includes('q'),
      },
      ep: parts[3] ?? '-',
    };
  } catch {
    return null;
  }
}

export function boardToFen(
  board: Board,
  turn: PieceColor,
  castling: Record<string, boolean>,
  ep: string,
): string {
  const rows: string[] = [];
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    let row = '';
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece) {
        if (empty > 0) {
          row += empty;
          empty = 0;
        }
        const ch = FEN_LETTER[piece.type];
        row += piece.color === 'white' ? ch.toUpperCase() : ch;
      } else {
        empty++;
      }
    }
    if (empty > 0) row += empty;
    rows.push(row);
  }
  const placement = rows.join('/');
  const turnChar = turn === 'white' ? 'w' : 'b';
  let castlingStr = '';
  if (castling.whiteKingSide) castlingStr += 'K';
  if (castling.whiteQueenSide) castlingStr += 'Q';
  if (castling.blackKingSide) castlingStr += 'k';
  if (castling.blackQueenSide) castlingStr += 'q';
  if (!castlingStr) castlingStr = '-';
  return `${placement} ${turnChar} ${castlingStr} ${ep} 0 1`;
}

export const PIECE_PALETTE: { type: PieceType; color: PieceColor }[] = [
  { type: 'king', color: 'white' },
  { type: 'queen', color: 'white' },
  { type: 'rook', color: 'white' },
  { type: 'bishop', color: 'white' },
  { type: 'knight', color: 'white' },
  { type: 'pawn', color: 'white' },
  { type: 'king', color: 'black' },
  { type: 'queen', color: 'black' },
  { type: 'rook', color: 'black' },
  { type: 'bishop', color: 'black' },
  { type: 'knight', color: 'black' },
  { type: 'pawn', color: 'black' },
];
