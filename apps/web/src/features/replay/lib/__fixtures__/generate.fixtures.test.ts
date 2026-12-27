/**
 * Fixture recorder (opt-in): plays real bot-vs-bot games with the shared
 * engines and records them exactly like the backend does, in both the
 * current format (per-move frames) and the legacy format (final state +
 * action log). Run with:
 *
 *   GENERATE_REPLAY_FIXTURES=1 pnpm vitest run src/features/replay/lib/__fixtures__
 *   (or GENERATE_REPLAY_FIXTURES=tower_defense_v1 to record one game)
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'vitest';
import type { BaseGameState, GameActionContext } from '@arcadeum/games-core';
import { buildReplayFrame } from '@arcadeum/games-core/replay/index';
import type { ReplayFrame } from '@arcadeum/games-core/replay/index';
import { projectReplaySnapshot } from '@arcadeum/games-core/replay/index';
import { OFFLINE_GAMES } from '@/features/offline/lib/offline-registry';
import type { ReplayAction } from '../types';
import type { ReplayFixture } from './fixture.types';

const TWO_PLAYERS = ['user-1', 'bot-2'];
const FOUR_PLAYERS = ['user-1', 'bot-2', 'bot-3', 'bot-4'];
const FOUR_PLAYER_GAMES = new Set(['hearts_v1', 'spades_v1']);
/** Tried when the offline bot has no valid move (its own bugs aside). */
const FALLBACK_ACTIONS = [
  'draw',
  'draw_card',
  'confirmPlacement',
  'pass_turn',
  'pass',
];
/** Actions that would loop forever if repeated (re-shuffles placement). */
const NO_REPEAT = new Set(['autoPlace']);
const MAX_ACTIONS = 300;
/** Long multi-hand games are trimmed to keep the repository small. */
const MAX_SAVED_FRAMES: Record<string, number> = {
  backgammon_v1: 120,
  hearts_v1: 120,
  spades_v1: 120,
};
const LEGACY_GAMES = new Set([
  'tic_tac_toe_v1',
  'chess_v1',
  'go_v1',
  'pachisi_v1',
]);
const CONFIG: Record<string, Record<string, unknown>> = {
  go_v1: { options: { boardSize: 9 } },
  tower_defense_v1: { options: { mode: 'quick' } },
};

function ctx(userId: string): GameActionContext {
  return {
    userId,
    roomId: 'fixture',
    sessionId: 'fixture',
    timestamp: new Date(),
  };
}

function turnOf(state: BaseGameState): string | null {
  const s = state as {
    playerOrder?: string[];
    currentTurnIndex?: number;
    currentPlayerIndex?: number;
    currentTurnColor?: string;
    players?: Array<{ playerId: string; color?: string }>;
  };
  if (typeof s.currentTurnIndex === 'number' && s.playerOrder) {
    return s.playerOrder[s.currentTurnIndex] ?? null;
  }
  if (s.currentTurnColor && s.players) {
    return (
      s.players.find((p) => p.color === s.currentTurnColor)?.playerId ?? null
    );
  }
  if (typeof s.currentPlayerIndex === 'number' && s.players) {
    return s.players[s.currentPlayerIndex]?.playerId ?? null;
  }
  return null;
}

/** Same extraction the backend used for legacy replays. */
function legacyFinalState(state: BaseGameState, gameId: string) {
  const clone = structuredClone(state) as Record<string, unknown>;
  delete clone.logs;
  delete clone.stateHistory;
  delete clone.gameResult;
  delete clone.legalMovesForCurrentPlayer;
  if (gameId === 'chess_v1') {
    clone.moveHistory = [];
    if (Array.isArray(clone.positionHistory)) {
      clone.positionHistory = [clone.positionHistory[0]];
    }
  }
  return clone;
}

async function record(gameId: string): Promise<ReplayFixture> {
  const entry = OFFLINE_GAMES[gameId];
  const engine = await entry.createEngine();
  const PLAYERS = FOUR_PLAYER_GAMES.has(gameId) ? FOUR_PLAYERS : TWO_PLAYERS;
  let state = engine.initializeState(PLAYERS, CONFIG[gameId]);
  const lastAction = new Map<string, string>();
  const start = projectReplaySnapshot(gameId, state);
  const frames: ReplayFrame[] = [];
  let at = Date.parse('2026-11-29T12:00:00Z');

  for (let i = 0; i < MAX_ACTIONS && !engine.isGameOver(state); i++) {
    const turn = turnOf(state);
    const candidates = turn
      ? [turn, ...PLAYERS.filter((p) => p !== turn)]
      : PLAYERS;
    let moved = false;
    const tries: Array<{
      playerId: string;
      action: string;
      payload?: unknown;
    }> = [];
    for (const playerId of candidates) {
      const decision = await entry.botDecide(state, engine, playerId);
      if (decision) tries.push({ playerId, ...decision });
    }
    for (const playerId of candidates) {
      for (const action of FALLBACK_ACTIONS) tries.push({ playerId, action });
    }
    for (const { playerId, action, payload } of tries) {
      if (NO_REPEAT.has(action) && lastAction.get(playerId) === action)
        continue;
      const normalized = engine.normalizeState?.(state) ?? state;
      const c = ctx(playerId);
      let result;
      try {
        if (!engine.validateAction(normalized, action, c, payload)) continue;
        result = engine.executeAction(normalized, action, c, payload);
      } catch {
        continue;
      }
      if (!result.success || !result.state) continue;
      state = result.state;
      lastAction.set(playerId, action);
      at += 1500;
      frames.push(
        buildReplayFrame({
          gameId,
          action,
          actorId: playerId,
          state,
          at: new Date(at),
        }),
      );
      moved = true;
      break;
    }
    if (!moved) break;
  }

  const cap = MAX_SAVED_FRAMES[gameId];
  const trimmed = cap !== undefined && frames.length > cap;
  const over = engine.isGameOver(state) && !trimmed;
  const result = over ? engine.getResult(state) : undefined;
  const fixture: ReplayFixture = {
    gameId,
    finished: over,
    result: result
      ? { winnerIds: result.winnerIds, isDraw: result.isDraw }
      : undefined,
    start,
    frames: trimmed ? frames.slice(0, cap) : frames,
  };
  if (LEGACY_GAMES.has(gameId)) {
    const actions: ReplayAction[] = state.logs
      .filter((l) => l.type === 'action')
      .map((l) => ({
        action: l.kind ?? l.type,
        userId: l.senderId ?? '',
        payload: { message: l.message, targetId: l.targetId },
        timestamp: l.createdAt,
      }));
    fixture.legacy = { initialState: legacyFinalState(state, gameId), actions };
  }
  return fixture;
}

/** `1` records every game; otherwise a comma list of game ids. */
const ONLY = process.env.GENERATE_REPLAY_FIXTURES;
const selected = (gameId: string) =>
  !ONLY || ONLY === '1' || ONLY.split(',').includes(gameId);

describe.skipIf(!process.env.GENERATE_REPLAY_FIXTURES)(
  'record replay fixtures',
  () => {
    for (const gameId of Object.keys(OFFLINE_GAMES).filter(selected)) {
      it(`records ${gameId}`, async () => {
        const fixture = await record(gameId);
        writeFileSync(
          join(__dirname, `${gameId}.json`),
          `${JSON.stringify(fixture)}\n`,
        );
      }, 120_000);
    }
  },
);
