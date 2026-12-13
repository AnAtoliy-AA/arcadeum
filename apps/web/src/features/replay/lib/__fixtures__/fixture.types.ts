import type {
  ReplayFrame,
  ReplaySnapshot,
} from '@arcadeum/games-core/replay/index';
import type { ReplayAction, ReplayDetail, ReplayResult } from '../types';

/** A real game recorded by `generate.fixtures.test.ts`. */
export interface ReplayFixture {
  gameId: string;
  finished: boolean;
  result?: ReplayResult;
  start: ReplaySnapshot | null;
  frames: ReplayFrame[];
  /** Same game in the legacy storage format (selected games only). */
  legacy?: {
    initialState: Record<string, unknown>;
    actions: ReplayAction[];
  };
}

const BASE = {
  replayId: 'fixture-replay',
  roomId: 'fixture-room',
  sessionId: 'fixture-session',
  playerIds: ['user-1', 'bot-2'],
  players: [
    { id: 'user-1', displayName: 'Alice' },
    { id: 'bot-2', displayName: 'Bot' },
  ],
  durationMs: 60_000,
  createdAt: '2026-11-29T12:00:00Z',
};

/** Replay as served by the API for the current format. */
export function fixtureToReplay(fixture: ReplayFixture): ReplayDetail {
  return {
    ...BASE,
    gameId: fixture.gameId,
    result: fixture.result,
    initialState: {},
    actions: [],
    format: 2,
    start: fixture.start,
    frames: fixture.frames,
    totalMoves: fixture.frames.length,
  };
}

/** Replay as stored before frames were recorded. */
export function fixtureToLegacyReplay(fixture: ReplayFixture): ReplayDetail {
  if (!fixture.legacy) throw new Error(`${fixture.gameId} has no legacy data`);
  return {
    ...BASE,
    gameId: fixture.gameId,
    result: fixture.result,
    initialState: fixture.legacy.initialState,
    actions: fixture.legacy.actions,
    totalMoves: fixture.legacy.actions.length,
  };
}
