import type {
  Board,
  BoardPosition,
  File,
  Rank,
  ChessPiece,
  CastlingRights,
  ChessState,
} from '@arcadeum/games-core/games/chess/chess.types';
import type {
  PieceColor,
  PieceType,
} from '@arcadeum/games-core/games/chess/chess.constants';
import {
  posToBoardCoords,
  findKing,
  oppositeColor,
} from '@arcadeum/games-core/games/chess/chess.board';
import { isInCheck } from '@arcadeum/games-core/games/chess/chess.attacks';
import { getLegalMoves } from '@arcadeum/games-core/games/chess/chess.move-generator';
import { parseFenPiecePlacement } from '@/features/analysis/lib/fen';

/**
 * What a bare board cannot say: who may still castle, and whether a pawn can
 * be taken en passant right now.
 */
interface PositionContext {
  castlingRights: CastlingRights;
  enPassantTarget: BoardPosition | null;
}

/** Used for boards that did not come from a FEN or a move (legacy callers). */
const PERMISSIVE_CONTEXT: PositionContext = {
  castlingRights: {
    whiteKingSide: true,
    whiteQueenSide: true,
    blackKingSide: true,
    blackQueenSide: true,
  },
  enPassantTarget: null,
};

/**
 * Context is recorded against the board object itself by the two functions
 * that create puzzle boards (`getPuzzleInitialBoard`, `applyUciMoveToBoard`),
 * so every caller that passes those boards back in gets correct castling and
 * en passant without threading an extra argument through the UI.
 */
const contexts = new WeakMap<Board, PositionContext>();

function contextOf(board: Board): PositionContext {
  return contexts.get(board) ?? PERMISSIVE_CONTEXT;
}

function contextFromFen(fen: string): PositionContext {
  const parts = fen.trim().split(/\s+/);
  // A bare placement string (custom puzzles) carries no rights: stay permissive.
  if (parts.length < 3) return PERMISSIVE_CONTEXT;
  const castling = parts[2] ?? '-';
  const ep = parts[3];
  return {
    castlingRights: {
      whiteKingSide: castling.includes('K'),
      whiteQueenSide: castling.includes('Q'),
      blackKingSide: castling.includes('k'),
      blackQueenSide: castling.includes('q'),
    },
    enPassantTarget:
      ep && /^[a-h][1-8]$/.test(ep)
        ? { file: ep[0] as File, rank: parseInt(ep[1], 10) as Rank }
        : null,
  };
}

/** Rights and en passant target after `movingPiece` goes from -> to. */
function advanceContext(
  ctx: PositionContext,
  movingPiece: ChessPiece,
  from: BoardPosition,
  to: BoardPosition,
  captured: ChessPiece | null | undefined,
): PositionContext {
  const rights = { ...ctx.castlingRights };
  const home = (color: PieceColor) => (color === 'white' ? 1 : 8);

  if (movingPiece.type === 'king') {
    if (movingPiece.color === 'white') {
      rights.whiteKingSide = false;
      rights.whiteQueenSide = false;
    } else {
      rights.blackKingSide = false;
      rights.blackQueenSide = false;
    }
  }
  // A rook leaving, or being captured on, its home corner loses that side.
  const corner = (sq: BoardPosition, color: PieceColor) =>
    sq.rank === home(color)
      ? sq.file === 'h'
        ? 'K'
        : sq.file === 'a'
          ? 'Q'
          : null
      : null;
  if (movingPiece.type === 'rook') {
    const side = corner(from, movingPiece.color);
    if (side)
      rights[`${movingPiece.color}${side === 'K' ? 'KingSide' : 'QueenSide'}`] =
        false;
  }
  if (captured?.type === 'rook') {
    const side = corner(to, captured.color);
    if (side)
      rights[`${captured.color}${side === 'K' ? 'KingSide' : 'QueenSide'}`] =
        false;
  }

  const doublePush =
    movingPiece.type === 'pawn' && Math.abs(to.rank - from.rank) === 2;
  return {
    castlingRights: rights,
    enPassantTarget: doublePush
      ? { file: from.file, rank: ((from.rank + to.rank) / 2) as Rank }
      : null,
  };
}

const PROMO_MAP: Record<string, PieceType> = {
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
};

export function parseUciMove(uci: string): {
  from: BoardPosition;
  to: BoardPosition;
  promo?: PieceType;
} {
  const fromFile = uci[0] as File;
  const fromRank = parseInt(uci[1] ?? '1', 10) as Rank;
  const toFile = uci[2] as File;
  const toRank = parseInt(uci[3] ?? '1', 10) as Rank;
  const promoChar = uci[4]?.toLowerCase();
  const promo = promoChar ? PROMO_MAP[promoChar] : undefined;

  return {
    from: { file: fromFile, rank: fromRank },
    to: { file: toFile, rank: toRank },
    promo,
  };
}

export function applyUciMoveToBoard(
  board: Board,
  uci: string,
): {
  nextBoard: Board;
  isCapture: boolean;
  isCheck: boolean;
  kingPos: BoardPosition | null;
} {
  const { from, to, promo } = parseUciMove(uci);
  const { rank: fr, file: ff } = posToBoardCoords(from);
  const { rank: tr, file: tf } = posToBoardCoords(to);

  const movingPiece = board[fr]?.[ff];
  if (!movingPiece) {
    return {
      nextBoard: board,
      isCapture: false,
      isCheck: false,
      kingPos: null,
    };
  }

  const nextBoard: Board = board.map((row) => [...row]);
  const targetPiece = board[tr]?.[tf];
  let isCapture = targetPiece !== null && targetPiece !== undefined;

  if (movingPiece.type === 'pawn' && ff !== tf && !targetPiece) {
    nextBoard[fr][tf] = null;
    isCapture = true;
  }

  if (movingPiece.type === 'king' && Math.abs(tf - ff) === 2) {
    if (tf === 6) {
      nextBoard[tr][5] = nextBoard[tr][7];
      nextBoard[tr][7] = null;
    } else if (tf === 2) {
      nextBoard[tr][3] = nextBoard[tr][0];
      nextBoard[tr][0] = null;
    }
  }

  const pieceToPlace: ChessPiece = promo
    ? { type: promo, color: movingPiece.color }
    : movingPiece;

  nextBoard[tr][tf] = pieceToPlace;
  nextBoard[fr][ff] = null;

  contexts.set(
    nextBoard,
    advanceContext(contextOf(board), movingPiece, from, to, targetPiece),
  );

  const opponentColor = oppositeColor(movingPiece.color);
  const isCheck = isInCheck(nextBoard, opponentColor);
  const kingPos = findKing(nextBoard, opponentColor);

  return {
    nextBoard,
    isCapture,
    isCheck,
    kingPos,
  };
}

function puzzleState(board: Board, turnColor: PieceColor): ChessState {
  return {
    variant: 'standard',
    gameCreatedAt: 0,
    timeControl: null,
    board,
    currentTurnColor: turnColor,
    castlingRights: contextOf(board).castlingRights,
    enPassantTarget: contextOf(board).enPassantTarget,
    halfMoveClock: 0,
    fullMoveNumber: 1,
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
    positionHistory: [],
    currentTurnIndex: 0,
    logs: [],
    legalMovesForCurrentPlayer: [],
  };
}

export function getLegalDestinations(
  board: Board,
  turnColor: PieceColor,
  from: BoardPosition,
): BoardPosition[] {
  const legalMoves = getLegalMoves(puzzleState(board, turnColor), turnColor);
  return legalMoves
    .filter((m) => m.from.file === from.file && m.from.rank === from.rank)
    .map((m) => m.to);
}

export function getPuzzleInitialBoard(fen: string): Board {
  const board = parseFenPiecePlacement(fen);
  contexts.set(board, contextFromFen(fen));
  return board;
}

export function getPuzzleTurnColor(fen: string): PieceColor {
  const parts = fen.split(' ');
  return (parts[1] === 'b' ? 'black' : 'white') as PieceColor;
}

/**
 * True when `uci` is a legal move for `mover` that checkmates the opponent.
 * Puzzles accept any mate on the final move, not only the stored line.
 */
export function isCheckmatingMove(
  board: Board,
  mover: PieceColor,
  uci: string,
): boolean {
  const { from, to } = parseUciMove(uci);
  const legal = getLegalDestinations(board, mover, from).some(
    (sq) => sq.file === to.file && sq.rank === to.rank,
  );
  if (!legal) return false;
  const { nextBoard, isCheck } = applyUciMoveToBoard(board, uci);
  if (!isCheck) return false;
  const opponent: PieceColor = mover === 'white' ? 'black' : 'white';
  return getLegalMoves(puzzleState(nextBoard, opponent), opponent).length === 0;
}
