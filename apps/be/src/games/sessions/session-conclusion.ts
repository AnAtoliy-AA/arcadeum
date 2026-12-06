import { BadRequestException } from '@nestjs/common';
import type { GameSession } from '../schemas/game-session.schema';
import type {
  BaseGameState,
  GameResult,
  IGameEngine,
} from '../engines/base/game-engine.interface';
import { extractStatePlayerIds, isBotId } from '../../xp/lib/session-backfill';

/** Why a session ended without the engine's own game-over action. */
export type SessionEndReason = 'player_left' | 'no_humans';

/** Result stored on `state.gameResult` for a non-action completion. */
export interface ConcludedGameResult extends GameResult {
  reason?: SessionEndReason;
}

/**
 * What a player's departure did to the session:
 * - `none`: nothing changed (not active, not a player, or unsupported).
 * - `updated`: the document was mutated in place (caller saves it).
 * - `forfeit`: the caller must run the engine's `forfeit` action.
 */
export type DepartureOutcome = 'none' | 'updated' | 'forfeit';

/**
 * True once any action was recorded. Legacy sessions created before replay
 * recording have no `replayFrames`; they are assumed to have real moves so
 * leaving them keeps the pre-existing forfeit semantics.
 */
export function hasRecordedMoves(
  session: Pick<GameSession, 'replayFrames'>,
): boolean {
  const frames = session.replayFrames;
  return !Array.isArray(frames) || frames.length > 0;
}

/** Same shape the engines write for an aborted game (chess before move 2). */
export function abortedResult(reason: SessionEndReason): ConcludedGameResult {
  return { winnerIds: [], isDraw: false, aborted: true, reason };
}

/** Ids of players still in the game (`alive !== false`). */
export function alivePlayerIds(state: Record<string, unknown>): string[] {
  const players = state.players;
  if (!Array.isArray(players)) return extractStatePlayerIds(state);
  const alive: string[] = [];
  for (const p of players) {
    if (typeof p === 'string') alive.push(p);
    else if (p && typeof p === 'object') {
      const rec = p as { playerId?: unknown; alive?: unknown };
      if (typeof rec.playerId === 'string' && rec.alive !== false) {
        alive.push(rec.playerId);
      }
    }
  }
  return alive;
}

export function hasAliveHuman(state: Record<string, unknown>): boolean {
  return alivePlayerIds(state).some((id) => !isBotId(id));
}

/**
 * Result for a session that ends because no human is left playing: the
 * players still alive (bots) win, every human who dropped out lost.
 * Nobody alive means a draw.
 */
export function noHumansResult(
  state: Record<string, unknown>,
): ConcludedGameResult {
  const winnerIds = alivePlayerIds(state);
  return { winnerIds, isDraw: winnerIds.length === 0, reason: 'no_humans' };
}

function markCompleted(session: GameSession, result: GameResult): void {
  session.status = 'completed';
  session.state = { ...session.state, gameResult: result };
  session.markModified('state');
  session.updatedAt = new Date();
}

/** Mutates an active session into a `no_humans` completion. */
export function applyNoHumansConclusion(session: GameSession): void {
  const state = session.state ?? {};
  markCompleted(
    session,
    hasRecordedMoves(session)
      ? noHumansResult(state)
      : abortedResult('no_humans'),
  );
}

/**
 * Apply a player leaving an active session (leave, disconnect, host closes
 * the room). Mutates `session` in place; the caller saves it and fires the
 * completion hooks when it ended up `completed`.
 *
 * - Not a player in the engine state (spectator, already gone): `none`.
 * - Engines with `removePlayer` (Critical, Sea Battle, Hold'em) drop the
 *   player; if that ends the game, or leaves only bots alive, the session
 *   completes with the engine result (aborted when no move was made yet).
 * - Other engines: before any move the game is aborted (no rewards for
 *   anyone); after that the leaver forfeits via the engine's own action.
 * - `allowForfeit: false` (host kicks) never forfeits on the target's
 *   behalf, so a host cannot win by kicking the opponent.
 */
export function applyDeparture(
  session: GameSession,
  engine: IGameEngine,
  playerId: string,
  allowForfeit: boolean,
): DepartureOutcome {
  if (session.status !== 'active') return 'none';
  const state = session.state;
  if (!extractStatePlayerIds(state).includes(playerId)) return 'none';
  const moved = hasRecordedMoves(session);

  if (engine.removePlayer) {
    const result = engine.removePlayer(
      state as unknown as BaseGameState,
      playerId,
    );
    if (!result.success || !result.state) {
      throw new BadRequestException(result.error || 'Failed to remove player');
    }
    session.state = result.state;
    session.markModified('state');
    session.updatedAt = new Date();
    if (engine.isGameOver(result.state)) {
      markCompleted(
        session,
        moved ? engine.getResult(result.state) : abortedResult('player_left'),
      );
    } else if (!hasAliveHuman(session.state)) {
      markCompleted(
        session,
        moved ? noHumansResult(session.state) : abortedResult('player_left'),
      );
    }
    return 'updated';
  }

  if (!allowForfeit) return 'none';
  if (!moved) {
    markCompleted(session, abortedResult('player_left'));
    return 'updated';
  }
  return 'forfeit';
}
