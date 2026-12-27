import { projectReplaySnapshot } from '@arcadeum/games-core/replay/index';
import type { ReplayDetail, ReplayFrame, ReplaySnapshot } from './types';
import type { ReplayTimeline, TimelineStep } from './timeline.types';
import { reconstructChess } from './legacy/legacyChess';
import { reconstructGo } from './legacy/legacyGo';
import { reconstructTicTacToe } from './legacy/legacyTicTacToe';

const SNAPSHOT_KINDS = new Set<ReplaySnapshot['kind']>([
  'tic_tac_toe',
  'chess',
  'checkers',
  'go',
  'sea_battle',
  'backgammon',
  'race',
  'table',
  'tower_defense',
]);

function validSnapshot(v: unknown): ReplaySnapshot | null {
  if (typeof v !== 'object' || v === null || !('kind' in v)) return null;
  const kind = (v as { kind: unknown }).kind;
  return typeof kind === 'string' &&
    SNAPSHOT_KINDS.has(kind as ReplaySnapshot['kind'])
    ? (v as ReplaySnapshot)
    : null;
}

function frameStep(frame: ReplayFrame): TimelineStep {
  return {
    snapshot: validSnapshot(frame.snapshot),
    action: typeof frame.action === 'string' ? frame.action : null,
    actorId: typeof frame.actorId === 'string' ? frame.actorId : null,
    notation: frame.notation,
    dice: Array.isArray(frame.dice) ? frame.dice : undefined,
  };
}

const LEGACY_RECONSTRUCTORS: Record<
  string,
  (replay: ReplayDetail) => TimelineStep[] | null
> = {
  tic_tac_toe_v1: reconstructTicTacToe,
  chess_v1: reconstructChess,
  go_v1: reconstructGo,
};

function safe<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch {
    return null;
  }
}

/**
 * Turn stored replay data into steppable positions.
 *
 * - Format 2: recorded snapshots, one per move.
 * - Legacy: rebuilt from the move log where the log is precise enough
 *   (tic-tac-toe, chess, go); otherwise the stored final position.
 */
export function buildReplayTimeline(replay: ReplayDetail): ReplayTimeline {
  if (Array.isArray(replay.frames) && replay.frames.length > 0) {
    const steps = [
      {
        snapshot: validSnapshot(replay.start),
        action: null,
        actorId: null,
      },
      ...replay.frames.map(frameStep),
    ];
    if (steps.some((s) => s.snapshot !== null)) {
      return { mode: 'steps', steps };
    }
    return { mode: 'unavailable' };
  }

  const rebuild = LEGACY_RECONSTRUCTORS[replay.gameId];
  const rebuilt = rebuild ? safe(() => rebuild(replay)) : null;
  if (rebuilt && rebuilt.length > 1) return { mode: 'steps', steps: rebuilt };

  const final = safe(() =>
    projectReplaySnapshot(replay.gameId, replay.initialState),
  );
  return final ? { mode: 'final', final } : { mode: 'unavailable' };
}

/** Number of moves that can be stepped (0 when not steppable). */
export function timelineMoveCount(timeline: ReplayTimeline): number {
  return timeline.mode === 'steps' ? timeline.steps.length - 1 : 0;
}
