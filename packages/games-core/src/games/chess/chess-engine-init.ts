import { INITIAL_BOARD_FEN, INITIAL_CASTLING_RIGHTS } from './chess.constants';

import type { ChessEngineConfig, ChessPlayer, ChessState } from './chess.types';
import {
  parseFen,
  isInsufficientMaterial,
  generateChess960BackRank,
} from './chess.board';
import { getLegalMoves } from './chess.move-generator';

import { deriveCastlingRookFiles } from './chess.castling';

import { toFen } from './chess-fen';

import { createThreeCheckState } from './chess-variants/three-check';

import { createCrazyhouseState } from './chess-variants/crazyhouse';
import type { ChessEngineOps } from './chess-engine-ops';

export function buildInitialChessState(
  playerIds: string[],
  config: ChessEngineConfig | undefined,
  ops: ChessEngineOps,
): ChessState {
  if (playerIds.length !== 2)
    throw new Error('Chess requires exactly 2 players');

  const shouldRandomize =
    (config as Record<string, unknown>)?.firstPlayer === 'random';
  const orderedIds = shouldRandomize
    ? [...playerIds].sort(() => Math.random() - 0.5)
    : [...playerIds];

  const players: ChessPlayer[] = orderedIds.map((id, idx) => ({
    playerId: id,
    color: idx === 0 ? 'white' : ('black' as const),
    isBot: id.startsWith('bot-'),
  }));
  const opts =
    config && typeof config === 'object' && 'options' in config
      ? (config.options as ChessEngineConfig)
      : config;
  const timeControl = opts?.timeControl ?? null;
  const botDifficulty = opts?.botDifficulty ?? opts?.aiDifficulty ?? 'medium';
  const clocks = timeControl
    ? ({
        white: {
          remainingSeconds:
            timeControl.type === 'daily'
              ? (timeControl.daysPerMove ?? 1) * 86400
              : timeControl.initialSeconds,
          lastMoveTimestamp: 0,
        },
        black: {
          remainingSeconds:
            timeControl.type === 'daily'
              ? (timeControl.daysPerMove ?? 1) * 86400
              : timeControl.initialSeconds,
          lastMoveTimestamp: 0,
        },
      } as const)
    : null;
  const variant = opts?.variant ?? 'standard';
  const initialBoard =
    variant === 'chess960'
      ? (() => {
          const backRank = generateChess960BackRank();
          const board = parseFen(INITIAL_BOARD_FEN);
          board[7] = backRank;
          board[0] = backRank.map((p) => (p ? { ...p, color: 'black' } : null));
          return board;
        })()
      : parseFen(INITIAL_BOARD_FEN);
  const baseState: ChessState = {
    variant,
    timeControl,
    botDifficulty,
    board: initialBoard,
    currentTurnColor: 'white',
    gameCreatedAt: Date.now(),
    castlingRights: { ...INITIAL_CASTLING_RIGHTS },
    castlingRookFiles: deriveCastlingRookFiles(initialBoard),
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    moveHistory: [],
    players,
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
    clocks,
    positionHistory: [
      toFen({
        variant,
        board: initialBoard,
        currentTurnColor: 'white',
        castlingRights: { ...INITIAL_CASTLING_RIGHTS },
        enPassantTarget: null,
        halfMoveClock: 0,
        fullMoveNumber: 1,
      } as ChessState),
    ],
    currentTurnIndex: 0,
    logs: [
      ops.createLogEntry('system', 'Chess game started. White moves first.'),
    ],
    legalMovesForCurrentPlayer: getLegalMoves(
      {
        variant,
        board: initialBoard,
        currentTurnColor: 'white',
        castlingRights: { ...INITIAL_CASTLING_RIGHTS },
        enPassantTarget: null,
      } as ChessState,
      'white',
    ).map((m) => ({ from: m.from, to: m.to, promotion: m.promotion })),
  };

  if (variant === 'three_check') {
    return createThreeCheckState(baseState);
  }
  if (variant === 'crazyhouse') {
    return createCrazyhouseState(baseState);
  }
  return baseState;
}
