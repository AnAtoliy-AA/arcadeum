import { createLogger } from '../../lib/logger';
import { BaseGameEngine } from '../../base/base-game-engine.abstract';
import type {
  GameActionContext,
  GameActionResult,
  GameMetadata,
} from '../../base/game-engine.interface';

import { canOfferDrawNow } from './chess.types';
import type { ChessEngineConfig, ChessState, MovePayload } from './chess.types';
import { oppositeColor, hasMatingMaterial } from './chess.board';
import { getLegalMoves } from './chess.move-generator';

import {
  canAbort,
  insufficientMaterialApplies,
  isChessDraw,
  isChessGameOver,
  recomputeVariantCounters,
  restoreFromFen,
  setEndReason,
  toLegalMoveList,
} from './chess-engine-rules';
import { isFlagged, restartTurnClock, zeroClock } from './chess-clock';

import { buildInitialChessState } from './chess-engine-init';
import { executeChessMove } from './chess-engine-move';
import { finishGame, markDraw } from './chess-engine-variants';
import type { ChessEngineOps } from './chess-engine-ops';

const ACTION = {
  MOVE: 'move',
  RESIGN: 'resign',
  FORFEIT: 'forfeit',
  DRAW_OFFER: 'draw_offer',
  DRAW_ACCEPT: 'draw_accept',
  TAKEBACK_OFFER: 'takeback_offer',
  TAKEBACK_ACCEPT: 'takeback_accept',
  TAKEBACK_DECLINE: 'takeback_decline',
  DRAW_DECLINE: 'draw_decline',
  ABORT: 'abort',
  TIMEOUT: 'timeout',
} as const;
export class ChessEngine extends BaseGameEngine<ChessState> {
  private readonly logger = createLogger('ChessEngine');

  private readonly ops: ChessEngineOps = {
    createLogEntry: (type, message, options) =>
      this.createLogEntry(type, message, options),
    cloneState: (state) => this.cloneState(state),
    successResult: (state, logs) => this.successResult(state, logs),
    errorResult: (error) => this.errorResult(error),
  };

  getMetadata(): GameMetadata {
    return {
      gameId: 'chess_v1',
      name: 'Chess',
      minPlayers: 2,
      maxPlayers: 2,
      version: '1.0.0',
      description:
        'Classic chess with full rules including castling, en passant, and promotion',
      category: 'Board Game',
    };
  }

  initializeState(playerIds: string[], config?: ChessEngineConfig): ChessState {
    return buildInitialChessState(playerIds, config, this.ops);
  }

  validateAction(
    state: ChessState,
    action: string,
    context: GameActionContext,
    payload?: unknown,
  ): boolean {
    const player = state.players.find((p) => p.playerId === context.userId);
    if (!player) return false;
    if (isChessGameOver(state)) return false;

    switch (action) {
      case ACTION.MOVE:
        if (player.color !== state.currentTurnColor || !payload) return false;
        return this.isValidMove(state, payload as MovePayload);
      case ACTION.RESIGN:
      case ACTION.FORFEIT:
        return true;
      case ACTION.TIMEOUT:
        // Issued by the server clock, only once the mover has run out of time.
        return player.color === state.currentTurnColor && isFlagged(state);
      case ACTION.ABORT:
        return canAbort(state);
      case ACTION.DRAW_OFFER:
        // FIDE 9.1.2.2: no repeat offer until a move has been played.
        return canOfferDrawNow(state, player.color);
      case ACTION.DRAW_ACCEPT:
      case ACTION.DRAW_DECLINE:
        return (
          state.drawOfferedBy !== null && state.drawOfferedBy !== context.userId
        );
      case ACTION.TAKEBACK_OFFER:
        return (
          !state.takebackOfferedBy &&
          this.takebackPlies(state, player.color) > 0
        );
      case ACTION.TAKEBACK_ACCEPT:
      case ACTION.TAKEBACK_DECLINE:
        return (
          state.takebackOfferedBy !== null &&
          state.takebackOfferedBy !== context.userId
        );
      default:
        return false;
    }
  }

  /**
   * Plies a takeback by `color` removes: their own last move, plus the
   * opponent's reply when it is already `color`'s turn again. Zero when
   * `color` has not moved yet.
   */
  private takebackPlies(
    state: ChessState,
    color: ChessState['currentTurnColor'],
  ): number {
    const history = state.moveHistory;
    if (history.length === 0) return 0;
    const lastMover = history[history.length - 1].piece.color;
    if (lastMover === color) return 1;
    return history.length >= 2 ? 2 : 0;
  }

  executeAction(
    state: ChessState,
    action: string,
    context: GameActionContext,
    payload?: unknown,
  ): GameActionResult<ChessState> {
    // The session layer calls executeAction directly, so the rules in
    // validateAction (turn order, offer and abort windows) are enforced here.
    if (!this.validateAction(state, action, context, payload)) {
      return this.errorResult(
        action === ACTION.MOVE
          ? 'Invalid move'
          : `Action not allowed: ${action}`,
      );
    }
    if (action === ACTION.MOVE) {
      return this.executeMove(state, context, payload as MovePayload);
    }
    if (action === ACTION.RESIGN || action === ACTION.FORFEIT) {
      return this.executeResign(state, context);
    }
    if (action === ACTION.DRAW_OFFER) {
      return this.executeDrawOffer(state, context);
    }
    if (action === ACTION.DRAW_ACCEPT) {
      return this.executeDrawAccept(state, context);
    }
    if (action === ACTION.TAKEBACK_OFFER) {
      return this.executeTakebackOffer(state, context);
    }
    if (action === ACTION.TAKEBACK_ACCEPT) {
      return this.executeTakebackAccept(state, context);
    }
    if (action === ACTION.TAKEBACK_DECLINE) {
      return this.executeTakebackDecline(state, context);
    }
    if (action === ACTION.DRAW_DECLINE) {
      return this.executeDrawDecline(state, context);
    }
    if (action === ACTION.ABORT) {
      return this.executeAbort(state, context);
    }
    if (action === ACTION.TIMEOUT) {
      return this.executeTimeout(state, context);
    }
    return this.errorResult(`Unknown action: ${action}`);
  }

  isGameOver(state: ChessState): boolean {
    return isChessGameOver(state);
  }

  getWinners(state: ChessState): string[] {
    if (isChessDraw(state) || state.isAborted) return [];
    if (state.winnerColor) {
      const winner = state.players.find((p) => p.color === state.winnerColor);
      return winner ? [winner.playerId] : [];
    }
    return [];
  }

  getResult(state: ChessState) {
    if (!this.isGameOver(state)) return { winnerIds: [], isDraw: false };
    if (state.isAborted) return { winnerIds: [], isDraw: false, aborted: true };
    if (isChessDraw(state)) return { winnerIds: [], isDraw: true };
    return { winnerIds: this.getWinners(state), isDraw: false };
  }

  sanitizeStateForPlayer(state: ChessState): Partial<ChessState> {
    return state;
  }

  getAvailableActions(state: ChessState, playerId: string): string[] {
    if (this.isGameOver(state)) return [];
    const player = state.players.find((p) => p.playerId === playerId);
    if (!player) return [];
    const base: string[] = canAbort(state)
      ? [ACTION.ABORT, ACTION.RESIGN, ACTION.FORFEIT]
      : [ACTION.RESIGN, ACTION.FORFEIT];
    return player.color === state.currentTurnColor
      ? [ACTION.MOVE, ...base]
      : base;
  }

  private isValidMove(state: ChessState, payload: MovePayload): boolean {
    const legalMoves = getLegalMoves(state, state.currentTurnColor);
    return legalMoves.some(
      (m) =>
        m.from.file === payload.fromFile &&
        m.from.rank === payload.fromRank &&
        m.to.file === payload.toFile &&
        m.to.rank === payload.toRank &&
        (!payload.promotion || m.promotion === payload.promotion),
    );
  }

  private executeMove(
    state: ChessState,
    context: GameActionContext,
    payload: MovePayload,
  ): GameActionResult<ChessState> {
    return executeChessMove(state, context, payload, this.ops);
  }

  private markDraw(
    state: ChessState,
    key: Parameters<typeof markDraw>[1],
    message: string,
  ): void {
    markDraw(state, key, message, this.ops);
  }

  private finish(state: ChessState): ChessState {
    return finishGame(state);
  }

  private executeResign(
    state: ChessState,
    context: GameActionContext,
  ): GameActionResult<ChessState> {
    const player = state.players.find((p) => p.playerId === context.userId);
    if (!player) return this.errorResult('Player not found');
    const newState = this.finish(this.cloneState(state));
    newState.winnerColor = oppositeColor(player.color);
    setEndReason(newState, 'resignation');
    newState.logs = [
      ...state.logs,
      this.createLogEntry(
        'system',
        `${player.color} resigned. ${newState.winnerColor} wins!`,
        { senderId: context.userId },
      ),
    ];
    return this.successResult(newState);
  }

  /**
   * Flag fall (FIDE 6.9): the flagged side loses, unless the opponent has no
   * possible way to checkmate, in which case the game is drawn.
   */
  private executeTimeout(
    state: ChessState,
    context: GameActionContext,
  ): GameActionResult<ChessState> {
    const player = state.players.find((p) => p.playerId === context.userId);
    if (!player) return this.errorResult('Player not found');
    const newState = this.finish(this.cloneState(state));
    const opponent = oppositeColor(player.color);
    zeroClock(newState, player.color);
    const opponentCanMate =
      !insufficientMaterialApplies(newState) ||
      hasMatingMaterial(newState.board, opponent);
    let message: string;
    if (opponentCanMate) {
      newState.winnerColor = opponent;
      setEndReason(newState, 'timeout');
      message = `${player.color} ran out of time. ${opponent} wins!`;
    } else {
      newState.isDrawByTimeout = true;
      setEndReason(newState, 'timeout_vs_insufficient');
      message = `${player.color} ran out of time, but ${opponent} cannot checkmate. Draw.`;
    }
    newState.logs = [...state.logs, this.createLogEntry('system', message)];
    return this.successResult(newState);
  }

  private executeAbort(
    state: ChessState,
    context: GameActionContext,
  ): GameActionResult<ChessState> {
    const player = state.players.find((p) => p.playerId === context.userId);
    if (!player) return this.errorResult('Player not found');
    const newState = this.finish(this.cloneState(state));
    newState.isAborted = true;
    setEndReason(newState, 'aborted');
    newState.logs = [
      ...state.logs,
      this.createLogEntry('system', 'Game aborted.', {
        senderId: context.userId,
      }),
    ];
    return this.successResult(newState);
  }

  private executeDrawOffer(
    state: ChessState,
    context: GameActionContext,
  ): GameActionResult<ChessState> {
    const player = state.players.find((p) => p.playerId === context.userId);
    if (!player) return this.errorResult('Player not found');
    const newState = this.cloneState(state);
    newState.drawOfferedBy = context.userId;
    newState.drawOfferPlies = {
      white: state.drawOfferPlies?.white ?? -1,
      black: state.drawOfferPlies?.black ?? -1,
      [player.color]: state.moveHistory.length,
    };
    newState.logs = [
      ...state.logs,
      this.createLogEntry('system', `${player.color} offers a draw.`, {
        senderId: context.userId,
      }),
    ];
    return this.successResult(newState);
  }

  private executeDrawAccept(
    state: ChessState,
    context: GameActionContext,
  ): GameActionResult<ChessState> {
    const newState = this.finish(this.cloneState(state));
    newState.isDrawByAgreement = true;
    setEndReason(newState, 'agreement');
    newState.logs = [
      ...state.logs,
      this.createLogEntry('system', 'Draw by agreement.', {
        senderId: context.userId,
      }),
    ];
    return this.successResult(newState);
  }

  private executeDrawDecline(
    state: ChessState,
    context: GameActionContext,
  ): GameActionResult<ChessState> {
    const newState = this.cloneState(state);
    newState.drawOfferedBy = null;
    newState.logs = [
      ...state.logs,
      this.createLogEntry('system', 'Draw offer declined.', {
        senderId: context.userId,
      }),
    ];
    return this.successResult(newState);
  }

  private executeTakebackOffer(
    state: ChessState,
    context: GameActionContext,
  ): GameActionResult<ChessState> {
    const player = state.players.find((p) => p.playerId === context.userId);
    if (!player) return this.errorResult('Player not found');
    const plies = this.takebackPlies(state, player.color);
    if (plies === 0) return this.errorResult('Nothing to take back');
    const newState = this.cloneState(state);
    newState.takebackOfferedBy = context.userId;
    newState.takebackMoveIndex = state.moveHistory.length - plies;
    newState.logs = [
      ...state.logs,
      this.createLogEntry('system', `${player.color} offers a takeback.`, {
        senderId: context.userId,
      }),
    ];
    return this.successResult(newState);
  }

  private executeTakebackAccept(
    state: ChessState,
    context: GameActionContext,
  ): GameActionResult<ChessState> {
    if (!state.takebackOfferedBy || state.takebackMoveIndex === null) {
      return this.errorResult('No takeback offer pending');
    }
    const revertToIndex = Math.max(0, state.takebackMoveIndex);
    const targetFen = state.positionHistory[revertToIndex];
    if (!targetFen) return this.errorResult('Takeback position unavailable');

    const newState = this.cloneState(state);
    newState.moveHistory = state.moveHistory.slice(0, revertToIndex);
    newState.positionHistory = state.positionHistory.slice(
      0,
      revertToIndex + 1,
    );
    restoreFromFen(newState, targetFen);
    recomputeVariantCounters(newState);
    newState.takebackOfferedBy = null;
    newState.takebackMoveIndex = null;
    newState.drawOfferedBy = null;
    newState.isCheckmate = false;
    newState.isStalemate = false;
    restartTurnClock(newState);
    newState.logs = [
      ...state.logs,
      this.createLogEntry('system', 'Takeback accepted.', {
        senderId: context.userId,
      }),
    ];
    newState.legalMovesForCurrentPlayer = toLegalMoveList(newState);
    return this.successResult(newState);
  }

  private executeTakebackDecline(
    state: ChessState,
    context: GameActionContext,
  ): GameActionResult<ChessState> {
    const newState = this.cloneState(state);
    newState.takebackOfferedBy = null;
    newState.takebackMoveIndex = null;
    newState.logs = [
      ...state.logs,
      this.createLogEntry('system', 'Takeback declined.', {
        senderId: context.userId,
      }),
    ];
    return this.successResult(newState);
  }
}
