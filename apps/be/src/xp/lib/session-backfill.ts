import { Types } from 'mongoose';

export type MatchResult = 'won' | 'lost' | 'draw';

/** Engine surface the session backfill needs (subset of IGameEngine). */
export interface ResultEngine {
  isGameOver(state: never): boolean;
  getWinners(state: never): string[];
  getResult(state: never): {
    winnerIds: string[];
    isDraw: boolean;
    aborted?: boolean;
  };
}

export type SessionSkipReason =
  | 'unknown_game'
  | 'not_finished'
  | 'aborted'
  | 'no_result'
  | 'unreadable_state'
  | 'no_players'
  | 'no_registered_players';

export type ResolvedSession =
  { ok: true; winners: string[] } | { ok: false; reason: SessionSkipReason };

const NON_HUMAN_PREFIXES = ['bot-', 'bot_', 'anon_', 'guest_'];

export function isBotId(id: string): boolean {
  return id.startsWith('bot-') || id.startsWith('bot_');
}

/**
 * True for ids that can belong to a registered account: not a bot/guest
 * synthetic id and a valid ObjectId (User._id). Existence in the users
 * collection is checked separately.
 */
export function isHumanCandidate(id: string): boolean {
  if (NON_HUMAN_PREFIXES.some((p) => id.startsWith(p))) return false;
  return Types.ObjectId.isValid(id) && /^[0-9a-f]{24}$/i.test(id);
}

function pushId(out: Set<string>, value: unknown): void {
  if (typeof value === 'string' && value.length > 0) out.add(value);
}

/**
 * Player ids recorded in an engine state. Engines store players as
 * `players: [{ playerId }]` (or plain strings), `playerOrder: string[]`, or
 * team rosters `teams: [{ playerIds }]`. Bots appear here even when they were
 * never added to the room's participants.
 */
export function extractStatePlayerIds(
  state: Record<string, unknown>,
): string[] {
  const ids = new Set<string>();
  const { players, playerOrder, teams } = state;
  if (Array.isArray(players)) {
    for (const p of players) {
      if (typeof p === 'string') pushId(ids, p);
      else if (p && typeof p === 'object') {
        const rec = p as Record<string, unknown>;
        pushId(ids, rec.playerId ?? rec.userId ?? rec.id);
      }
    }
  }
  if (Array.isArray(playerOrder)) playerOrder.forEach((id) => pushId(ids, id));
  if (Array.isArray(teams)) {
    for (const t of teams) {
      const roster = (t as { playerIds?: unknown } | null)?.playerIds;
      if (Array.isArray(roster)) roster.forEach((id) => pushId(ids, id));
    }
  }
  return [...ids];
}

function storedGameResult(
  state: Record<string, unknown>,
): { winnerIds?: unknown; isDraw?: unknown; aborted?: unknown } | null {
  const r = state.gameResult;
  return r && typeof r === 'object' ? r : null;
}

/**
 * Decide whether a `completed` session ended with a real result and who won.
 * Prefers `state.gameResult` (written by the engine when the game ended, so
 * it survives the cleanup jobs that strip `state.players`), otherwise asks
 * the engine. Sessions closed by the stale/abandon jobs (no result) are
 * rejected. Empty winners mean a draw, as in the live post-match path.
 */
export function resolveSessionResult(
  state: Record<string, unknown>,
  engine: ResultEngine | null,
): ResolvedSession {
  const stored = storedGameResult(state);
  if (stored?.aborted === true) return { ok: false, reason: 'aborted' };
  if (stored && Array.isArray(stored.winnerIds)) {
    const winners = stored.winnerIds.filter(
      (id): id is string => typeof id === 'string',
    );
    if (winners.length === 0 && stored.isDraw === false) {
      return { ok: false, reason: 'no_result' };
    }
    return { ok: true, winners };
  }
  if (!engine) return { ok: false, reason: 'unknown_game' };
  try {
    const s = state as never;
    if (!engine.isGameOver(s)) return { ok: false, reason: 'not_finished' };
    const result = engine.getResult(s);
    if (result.aborted === true) return { ok: false, reason: 'aborted' };
    const winners = engine.getWinners(s);
    if (winners.length === 0 && result.isDraw === false) {
      return { ok: false, reason: 'no_result' };
    }
    return { ok: true, winners };
  } catch {
    return { ok: false, reason: 'unreadable_state' };
  }
}

/** Same rule as GamePostMatchService.awardMultiplayerXp. */
export function resultFor(userId: string, winners: string[]): MatchResult {
  if (winners.includes(userId)) return 'won';
  return winners.length === 0 ? 'draw' : 'lost';
}

/** PlayerStats `$inc` for one result; mirrors PlayerStatsService.recordGameResult. */
export function statsIncrement(
  result: MatchResult,
  hasBots: boolean,
): Record<string, number> {
  const won = result === 'won' ? 1 : 0;
  const lost = result === 'lost' ? 1 : 0;
  const draw = result === 'draw' ? 1 : 0;
  const pvp = hasBots ? 0 : 1;
  const bot = hasBots ? 1 : 0;
  return {
    totalGames: 1,
    wins: won,
    losses: lost,
    draws: draw,
    pvpGames: pvp,
    pvpWins: pvp * won,
    pvpLosses: pvp * lost,
    pvpDraws: pvp * draw,
    botGames: bot,
    botWins: bot * won,
    botLosses: bot * lost,
    botDraws: bot * draw,
  };
}
