import {
  MAX_REPLAY_FRAMES,
  buildReplayFrame,
  projectReplaySnapshot,
} from '@arcadeum/games-core/replay/index';
import type { GameSession } from '../schemas/game-session.schema';

/** Fields stored on a new session so its replay can be stepped later. */
export function initialReplayFields(
  gameId: string,
  initialState: unknown,
): Pick<GameSession, 'replayStart' | 'replayFrames'> {
  const start = projectReplaySnapshot(gameId, initialState);
  return {
    replayStart: start as unknown as Record<string, unknown> | null,
    replayFrames: [],
  };
}

/**
 * Record the public snapshot after an action. Only sessions created with
 * replay recording (they have `replayFrames`) get frames, so sessions that
 * were already running when recording shipped stay consistent (legacy).
 */
export function appendReplayFrame(
  session: GameSession,
  action: string,
  actorId: string,
  at: Date,
): void {
  const frames = session.replayFrames;
  if (!Array.isArray(frames) || frames.length >= MAX_REPLAY_FRAMES) return;
  const frame = buildReplayFrame({
    gameId: session.gameId,
    action,
    actorId,
    state: session.state,
    at,
  });
  // MongooseArray.push is saved as an atomic $push (no full rewrite).
  frames.push(frame as unknown as Record<string, unknown>);
}
