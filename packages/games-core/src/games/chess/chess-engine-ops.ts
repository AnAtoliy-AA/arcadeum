import type {
  ChatScope,
  GameActionResult,
  GameLogEntry,
} from '../../base/game-engine.interface';
import type { ChessState } from './chess.types';

/**
 * The few BaseGameEngine helpers the extracted chess rule functions need.
 * ChessEngine builds this once from its own protected helpers, so the
 * extracted code behaves exactly as when it lived on the class.
 */
export interface ChessEngineOps {
  createLogEntry: (
    type: 'system' | 'action' | 'message',
    message: string,
    options?: {
      kind?: string;
      scope?: ChatScope;
      senderId?: string;
      senderName?: string;
      targetId?: string;
    },
  ) => GameLogEntry;
  cloneState: (state: ChessState) => ChessState;
  successResult: (
    state: ChessState,
    logs?: GameLogEntry[],
  ) => GameActionResult<ChessState>;
  errorResult: (error: string) => GameActionResult<ChessState>;
}
