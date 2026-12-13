import type { LiveRoomItem, LiveStatsData } from '@/features/live-stats';

/** Per-game activity row for the "Games right now" panel. */
export interface LiveGameRow {
  gameId: string;
  /** Matches being played right now. */
  live: number;
  /** Players waiting in matchmaking. */
  searching: number;
  /** Matches over the last 24 hours. */
  today: number;
}

const MAX_GAME_ROWS = 5;
const MAX_ROOM_ROWS = 4;

/**
 * Merge the per-game live counts, queues and daily matches into one list,
 * busiest first: live matches, then people searching, then today's matches.
 */
export function buildGameRows(
  stats: LiveStatsData,
  limit = MAX_GAME_ROWS,
): LiveGameRow[] {
  const rows = new Map<string, LiveGameRow>();
  const row = (gameId: string): LiveGameRow => {
    const existing = rows.get(gameId);
    if (existing) return existing;
    const created = { gameId, live: 0, searching: 0, today: 0 };
    rows.set(gameId, created);
    return created;
  };
  for (const [gameId, count] of Object.entries(stats.activeGamesByGame ?? {})) {
    if (count > 0) row(gameId).live = count;
  }
  for (const [gameId, count] of Object.entries(stats.waitingQueues ?? {})) {
    if (count > 0) row(gameId).searching = count;
  }
  for (const game of stats.popularGames ?? []) {
    if (game.matchesCount > 0) row(game.gameId).today = game.matchesCount;
  }
  return [...rows.values()]
    .sort(
      (a, b) =>
        b.live - a.live ||
        b.searching - a.searching ||
        b.today - a.today ||
        a.gameId.localeCompare(b.gameId),
    )
    .slice(0, limit);
}

/**
 * Rooms worth showing: public, joinable lobbies first (fullest first, they
 * start soonest), then matches in progress to watch.
 */
export function pickRooms(
  rooms: LiveRoomItem[],
  limit = MAX_ROOM_ROWS,
): LiveRoomItem[] {
  const visible = rooms.filter(
    (r) => !r.visibility || r.visibility === 'public',
  );
  const lobbies = visible
    .filter((r) => r.status === 'lobby' && r.currentPlayers < r.maxPlayers)
    .sort(
      (a, b) =>
        b.currentPlayers / b.maxPlayers - a.currentPlayers / a.maxPlayers,
    );
  const live = visible.filter((r) => r.status === 'in_progress');
  return [...lobbies, ...live].slice(0, limit);
}

export type LiveStatus = 'loading' | 'error' | 'ready';

/**
 * Loading until the first response; an error only matters while nothing
 * is known yet (a failed refresh keeps showing the last good numbers).
 */
export function liveStatus(known: boolean, fetchError: boolean): LiveStatus {
  if (known) return 'ready';
  return fetchError ? 'error' : 'loading';
}
