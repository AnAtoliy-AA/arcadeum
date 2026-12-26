import type {
  ChessState,
  File,
  Rank,
} from '@arcadeum/games-core/games/chess/chess.types';
import { parseFen } from '@arcadeum/games-core/games/chess/chess.board';

export const INITIAL_FEN =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** FENs are short; anything longer is not a position. */
const MAX_FEN_LENGTH = 100;

function hasValidShape(board: ChessState['board']): boolean {
  if (board.length !== 8 || board.some((row) => row.length !== 8)) return false;
  let whiteKings = 0;
  let blackKings = 0;
  for (const row of board) {
    for (const piece of row) {
      if (piece?.type !== 'king') continue;
      if (piece.color === 'white') whiteKings++;
      else blackKings++;
    }
  }
  return whiteKings === 1 && blackKings === 1;
}

/**
 * Builds a playable standard-chess state from a full FEN, or null when the
 * text is not a usable position (wrong shape, missing or extra kings).
 */
export function parseFullFen(fen: string): ChessState | null {
  try {
    if (fen.length > MAX_FEN_LENGTH) return null;
    const parts = fen.trim().split(/\s+/);
    const board = parseFen(fen.trim());
    if (!hasValidShape(board)) return null;
    const turn = (parts[1] ?? 'w') === 'w' ? 'white' : 'black';
    const castling = parts[2] ?? '-';
    const ep = parts[3];
    return {
      variant: 'standard',
      gameCreatedAt: Date.now(),
      timeControl: null,
      board,
      currentTurnColor: turn,
      castlingRights: {
        whiteKingSide: castling.includes('K'),
        whiteQueenSide: castling.includes('Q'),
        blackKingSide: castling.includes('k'),
        blackQueenSide: castling.includes('q'),
      },
      enPassantTarget:
        ep && ep !== '-' && /^[a-h][1-8]$/.test(ep)
          ? { file: ep[0] as File, rank: parseInt(ep[1], 10) as Rank }
          : null,
      halfMoveClock: parseInt(parts[4] ?? '0', 10) || 0,
      fullMoveNumber: parseInt(parts[5] ?? '1', 10) || 1,
      moveHistory: [],
      players: [
        { playerId: 'white', color: 'white', isBot: false },
        { playerId: 'black', color: 'black', isBot: false },
      ],
      winnerColor: null,
      isCheck: false,
      isCheckmate: false,
      isStalemate: false,
      isDrawByRepetition: false,
      isDrawByFiftyMoveRule: false,
      isInsufficientMaterial: false,
      isDrawByAgreement: false,
      drawOfferedBy: null,
      takebackOfferedBy: null,
      takebackMoveIndex: null,
      clocks: null,
      positionHistory: [fen],
      currentTurnIndex: 0,
      logs: [],
      legalMovesForCurrentPlayer: [],
    };
  } catch {
    return null;
  }
}
