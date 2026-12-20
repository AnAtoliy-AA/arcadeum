import type { ChessMove, ChessState } from './chess.types';

import { setEndReason } from './chess-engine-rules';

import { checkKingOfTheHillWin } from './chess-variants/king-of-the-hill';
import {
  recordCheck,
  checkThreeCheckWin,
  type ThreeCheckState,
} from './chess-variants/three-check';
import { isKingCaptured } from './chess-variants/atomic';
import {
  recordCapture,
  type CrazyhouseState,
} from './chess-variants/crazyhouse';
import type { ChessEngineOps } from './chess-engine-ops';

export function applyVariantRules(
  newState: ChessState,
  prevState: ChessState,
  move: ChessMove,
  opponentInCheck: boolean,
  ops: ChessEngineOps,
): void {
  const declare = (winner: ChessState['currentTurnColor'], message: string) => {
    newState.winnerColor = winner;
    setEndReason(newState, 'variant_win');
    newState.logs.push(ops.createLogEntry('system', message));
  };

  if (newState.variant === 'king_of_the_hill') {
    const kothWinner = checkKingOfTheHillWin(newState);
    if (kothWinner)
      declare(kothWinner, `${kothWinner} wins by King of the Hill!`);
  }

  if (newState.variant === 'three_check') {
    const tcState = newState as ThreeCheckState;
    if (!tcState.checkCount) tcState.checkCount = { white: 0, black: 0 };
    if (opponentInCheck) {
      tcState.checkCount = recordCheck(
        tcState,
        newState.currentTurnColor,
      ).checkCount;
      const winner = checkThreeCheckWin(tcState);
      if (winner) declare(winner, `${winner} wins by Three-Check!`);
    }
  }

  if (newState.variant === 'atomic' && move.captured) {
    if (isKingCaptured(newState, 'white')) {
      declare(
        'black',
        'Black wins! White king was destroyed in the explosion!',
      );
    } else if (isKingCaptured(newState, 'black')) {
      declare(
        'white',
        'White wins! Black king was destroyed in the explosion!',
      );
    }
  }

  if (newState.variant === 'crazyhouse') {
    const czState = newState as CrazyhouseState;
    if (!czState.capturedPieces) {
      czState.capturedPieces = { white: [], black: [] };
    }
    if (move.captured) {
      czState.capturedPieces = recordCapture(
        czState,
        move.captured,
        prevState.currentTurnColor,
      ).capturedPieces;
    }
  }
}

export function markDraw(
  state: ChessState,
  key:
    'isDrawByFiftyMoveRule' | 'isInsufficientMaterial' | 'isDrawByRepetition',
  message: string,
  ops: ChessEngineOps,
): void {
  state[key] = true;
  setEndReason(
    state,
    key === 'isDrawByFiftyMoveRule'
      ? 'fifty_move'
      : key === 'isInsufficientMaterial'
        ? 'insufficient_material'
        : 'repetition',
  );
  state.legalMovesForCurrentPlayer = [];
  state.logs.push(ops.createLogEntry('system', message));
}

export function finishGame(state: ChessState): ChessState {
  state.drawOfferedBy = null;
  state.takebackOfferedBy = null;
  state.takebackMoveIndex = null;
  state.legalMovesForCurrentPlayer = [];
  return state;
}
