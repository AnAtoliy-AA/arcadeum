import type {
  GameActionContext,
  GameActionResult,
} from '../../base/game-engine.interface';
import { FILES, INITIAL_BOARD_FEN } from './chess.constants';
import type { PieceType } from './chess.constants';

import type { ChessMove, ChessState, MovePayload, Rank } from './chess.types';
import {
  parseFen,
  boardCoordsToPos,
  oppositeColor,
  isThreefoldRepetition,
  isInsufficientMaterial,
} from './chess.board';
import { getLegalMoves, simulateMove } from './chess.move-generator';
import { isInCheck } from './chess.attacks';
import {
  updateCastlingRights,
  deriveCastlingRookFiles,
} from './chess.castling';
import {
  insufficientMaterialApplies,
  isChessGameOver,
  setEndReason,
  toLegalMoveList,
} from './chess-engine-rules';
import { applyMoveClock, isFlagged } from './chess-clock';
import { toFen } from './chess-fen';

import { applyExplosion } from './chess-variants/atomic';

import type { ChessEngineOps } from './chess-engine-ops';
import { applyVariantRules, markDraw } from './chess-engine-variants';

export function findLegalMove(
  state: ChessState,
  fromRank: number,
  fromFile: number,
  toRank: number,
  toFile: number,
  promotion?: PieceType,
): ChessMove | undefined {
  const legalMoves = getLegalMoves(state, state.currentTurnColor);
  return legalMoves.find(
    (m) =>
      m.from.file === FILES[fromFile] &&
      m.from.rank === ((8 - fromRank) as Rank) &&
      m.to.file === FILES[toFile] &&
      m.to.rank === ((8 - toRank) as Rank) &&
      (!promotion || m.promotion === promotion),
  );
}

export function executeChessMove(
  state: ChessState,
  context: GameActionContext,
  payload: MovePayload,
  ops: ChessEngineOps,
): GameActionResult<ChessState> {
  const markDrawWithOps = (
    drawState: ChessState,
    key: Parameters<typeof markDraw>[1],
    message: string,
  ): void => markDraw(drawState, key, message, ops);
  const applyVariantRulesWithOps = (
    newState: ChessState,
    prevState: ChessState,
    move: ChessMove,
    opponentInCheck: boolean,
  ): void => applyVariantRules(newState, prevState, move, opponentInCheck, ops);

  const fromFile = payload.fromFile.charCodeAt(0) - 97;
  const fromRank = 8 - payload.fromRank;
  const toFile = payload.toFile.charCodeAt(0) - 97;
  const toRank = 8 - payload.toRank;

  const move = findLegalMove(
    state,
    fromRank,
    fromFile,
    toRank,
    toFile,
    payload.promotion,
  );
  if (!move) return ops.errorResult('Invalid move');
  // Server-authoritative clock: no moves once the flag has fallen.
  if (isFlagged(state)) return ops.errorResult('Time expired');

  const newState = ops.cloneState(state);
  if (!newState.castlingRookFiles) {
    // Legacy sessions: pin the rook files before the board changes.
    newState.castlingRookFiles =
      state.variant === 'chess960'
        ? deriveCastlingRookFiles(state.board)
        : deriveCastlingRookFiles(parseFen(INITIAL_BOARD_FEN));
  }
  newState.board = simulateMove(state, move);

  newState.halfMoveClock =
    move.captured || move.piece.type === 'pawn' ? 0 : state.halfMoveClock + 1;

  newState.enPassantTarget =
    move.piece.type === 'pawn' && Math.abs(toRank - fromRank) === 2
      ? boardCoordsToPos((fromRank + toRank) / 2, fromFile)
      : null;

  updateCastlingRights(newState, move);

  newState.currentTurnColor = oppositeColor(state.currentTurnColor);
  if (state.currentTurnColor === 'black') {
    newState.fullMoveNumber++;
  }

  // A move answers any pending offer from the opponent (FIDE 9.1.2.3) and
  // invalidates any takeback request.
  if (newState.drawOfferedBy && newState.drawOfferedBy !== context.userId) {
    newState.drawOfferedBy = null;
  }
  newState.takebackOfferedBy = null;
  newState.takebackMoveIndex = null;

  applyMoveClock(newState, state.currentTurnColor);

  // Atomic explosions change the board before check / mate detection.
  if (newState.variant === 'atomic' && move.captured) {
    newState.board = applyExplosion(newState, move.to).board;
  }

  const opponentInCheck = isInCheck(newState.board, newState.currentTurnColor);
  newState.isCheck = opponentInCheck;

  const legalMoves = getLegalMoves(newState, newState.currentTurnColor);
  const hasLegalMoves = legalMoves.length > 0;

  let notation = move.notation;
  if (opponentInCheck && !hasLegalMoves) {
    notation += '#';
  } else if (opponentInCheck) {
    notation += '+';
  }
  newState.moveHistory = [...state.moveHistory, { ...move, notation }];
  newState.positionHistory = [...state.positionHistory, toFen(newState)];

  const fromRow = 8 - move.from.rank;
  const fromCol = move.from.file.charCodeAt(0) - 97;
  const toRow = 8 - move.to.rank;
  const toCol = move.to.file.charCodeAt(0) - 97;
  const moveLog = `${notation} Move from (${fromRow}, ${fromCol}) to (${toRow}, ${toCol})`;

  newState.logs = [
    ...state.logs,
    ops.createLogEntry('action', moveLog, { senderId: context.userId }),
  ];

  applyVariantRulesWithOps(newState, state, move, opponentInCheck);
  if (newState.winnerColor) {
    newState.legalMovesForCurrentPlayer = [];
    return ops.successResult(newState);
  }

  if (!hasLegalMoves) {
    if (opponentInCheck) {
      newState.isCheckmate = true;
      newState.winnerColor = state.currentTurnColor;
      setEndReason(newState, 'checkmate');
      newState.logs.push(
        ops.createLogEntry(
          'system',
          `Checkmate! ${state.currentTurnColor} wins!`,
        ),
      );
    } else {
      newState.isStalemate = true;
      setEndReason(newState, 'stalemate');
      newState.logs.push(ops.createLogEntry('system', 'Stalemate! Draw.'));
    }
  } else {
    // Checkmate takes precedence over the automatic draw rules (FIDE 9.6).
    if (
      insufficientMaterialApplies(newState) &&
      isInsufficientMaterial(newState.board)
    ) {
      markDrawWithOps(
        newState,
        'isInsufficientMaterial',
        'Draw by insufficient material.',
      );
    } else if (isThreefoldRepetition(newState.positionHistory)) {
      markDrawWithOps(
        newState,
        'isDrawByRepetition',
        'Draw by threefold repetition.',
      );
    } else if (newState.halfMoveClock >= 100) {
      markDrawWithOps(
        newState,
        'isDrawByFiftyMoveRule',
        'Draw by 50-move rule.',
      );
    }
  }

  newState.legalMovesForCurrentPlayer = isChessGameOver(newState)
    ? []
    : toLegalMoveList(newState);

  return ops.successResult(newState);
}
