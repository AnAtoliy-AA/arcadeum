import type { GameSession } from '../schemas/game-session.schema';

/** Append a chat message to the session log (caller saves). */
export function appendChatLog(
  session: GameSession,
  userId: string,
  message: string,
  scope: string,
  senderName?: string,
): void {
  const state = session.state;
  if (!Array.isArray(state.logs)) state.logs = [];
  (state.logs as Array<Record<string, unknown>>).push({
    id: globalThis.crypto.randomUUID().slice(0, 12),
    type: 'message',
    message,
    createdAt: new Date().toISOString(),
    scope,
    senderId: userId,
    senderName: senderName ?? null,
  });
  session.markModified('state');
  session.updatedAt = new Date();
}

/**
 * Remove a chat message if the caller is its sender or the host. Returns
 * false when nothing was removed (caller does not save).
 */
export function removeChatLog(
  session: GameSession,
  callerId: string,
  messageId: string,
): boolean {
  const state = session.state;
  const logs = state.logs as Array<Record<string, unknown>> | undefined;
  if (!Array.isArray(logs)) return false;
  const target = logs.find((l) => l.id === messageId);
  if (!target) return false;
  const isHost =
    Array.isArray(state.playerOrder) && state.playerOrder[0] === callerId;
  if (!isHost && target.senderId !== callerId) return false;
  state.logs = logs.filter((l) => l.id !== messageId);
  session.markModified('state');
  session.updatedAt = new Date();
  return true;
}

/**
 * Restore the previous snapshot from `state.stateHistory` (undo). Returns
 * false when there is no history (caller does not save).
 */
export function popStateHistory(session: GameSession): boolean {
  const state = session.state;
  const history = state.stateHistory as unknown[] | undefined;
  if (!history || history.length === 0) return false;
  const previousState = history[history.length - 1];
  state.stateHistory = history.slice(0, -1);
  session.state = previousState as Record<string, unknown>;
  session.markModified('state');
  session.updatedAt = new Date();
  return true;
}
