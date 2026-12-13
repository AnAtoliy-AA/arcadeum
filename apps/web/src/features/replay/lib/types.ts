import type {
  ReplayFrame,
  ReplaySnapshot,
} from '@arcadeum/games-core/replay/index';
import type { ActivityFeedActor } from '@/shared/api/activity';

export type { ReplayFrame, ReplaySnapshot };

export interface ReplayPlayer {
  id: string;
  displayName: string;
  role?: string;
  /** Public view (age policy aware). Missing on older API responses. */
  actor?: ActivityFeedActor;
}

export interface ReplayAction {
  action: string;
  userId: string;
  payload?: unknown;
  timestamp: string;
}

export interface ReplayResult {
  winnerIds: string[];
  isDraw: boolean;
}

export interface ReplaySummary {
  replayId: string;
  roomId: string;
  gameId: string;
  players: ReplayPlayer[];
  result?: ReplayResult;
  totalMoves: number;
  durationMs: number;
  createdAt: string;
}

export interface ReplayDetail extends ReplaySummary {
  sessionId: string;
  playerIds: string[];
  /** Legacy (format 1): the final state of the game, despite the name. */
  initialState: Record<string, unknown>;
  actions: ReplayAction[];
  gameOptions?: Record<string, unknown>;
  /** 2 when per-move frames were recorded. */
  format?: number;
  start?: ReplaySnapshot | null;
  frames?: ReplayFrame[];
}

export type PlaybackSpeed = 1 | 2 | 4;

export const PLAYBACK_SPEEDS: PlaybackSpeed[] = [1, 2, 4];

export const BASE_STEP_INTERVAL_MS = 1500;
