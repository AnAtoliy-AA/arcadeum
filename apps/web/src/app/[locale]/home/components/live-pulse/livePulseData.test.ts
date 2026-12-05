import { describe, expect, it } from 'vitest';
import type { LiveRoomItem, LiveStatsData } from '@/features/live-stats';
import { buildGameRows, liveStatus, pickRooms } from './livePulseData';

const EMPTY: LiveStatsData = {
  onlineUsers: 0,
  totalUsers: 0,
  totalMatches: 0,
  totalSubscribers: 0,
  platformSubscribers: {},
  activeGames: 0,
  waitingRooms: 0,
  waitingPlayers: 0,
  matchesToday: 0,
  popularGames: [],
  openRooms: [],
  recentActivity: [],
};

function room(over: Partial<LiveRoomItem>): LiveRoomItem {
  return {
    id: 'r',
    gameId: 'chess_v1',
    name: 'Room',
    hostId: 'h',
    hostName: 'Host',
    currentPlayers: 1,
    maxPlayers: 2,
    status: 'lobby',
    createdAt: '2026-12-06T00:00:00Z',
    ...over,
  };
}

describe('buildGameRows', () => {
  it('returns nothing when the platform is quiet', () => {
    expect(buildGameRows(EMPTY)).toEqual([]);
  });

  it('merges live, searching and today counts per game, busiest first', () => {
    const rows = buildGameRows({
      ...EMPTY,
      activeGamesByGame: { chess_v1: 2, go_v1: 0 },
      waitingQueues: { sea_battle_v1: 3, chess_v1: 1 },
      popularGames: [
        { gameId: 'tic_tac_toe_v1', activePlayers: 0, matchesCount: 9 },
        { gameId: 'chess_v1', activePlayers: 0, matchesCount: 4 },
        { gameId: 'go_v1', activePlayers: 0, matchesCount: 0 },
      ],
    });
    expect(rows).toEqual([
      { gameId: 'chess_v1', live: 2, searching: 1, today: 4 },
      { gameId: 'sea_battle_v1', live: 0, searching: 3, today: 0 },
      { gameId: 'tic_tac_toe_v1', live: 0, searching: 0, today: 9 },
    ]);
  });

  it('caps the number of rows', () => {
    const popularGames = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((g, i) => ({
      gameId: `${g}_v1`,
      activePlayers: 0,
      matchesCount: i + 1,
    }));
    const rows = buildGameRows({ ...EMPTY, popularGames });
    expect(rows).toHaveLength(5);
    expect(rows[0].gameId).toBe('g_v1');
  });
});

describe('pickRooms', () => {
  it('lists joinable lobbies first (fullest first), then live matches', () => {
    const picked = pickRooms([
      room({ id: 'live', status: 'in_progress', currentPlayers: 2 }),
      room({ id: 'half', currentPlayers: 1, maxPlayers: 4 }),
      room({ id: 'almost', currentPlayers: 3, maxPlayers: 4 }),
    ]);
    expect(picked.map((r) => r.id)).toEqual(['almost', 'half', 'live']);
  });

  it('skips full lobbies and rooms that are not public', () => {
    const picked = pickRooms([
      room({ id: 'full', currentPlayers: 2, maxPlayers: 2 }),
      room({ id: 'private', visibility: 'private' }),
      room({ id: 'unlisted', visibility: 'unlisted' }),
      room({ id: 'ok', visibility: 'public' }),
    ]);
    expect(picked.map((r) => r.id)).toEqual(['ok']);
  });

  it('caps the list', () => {
    const rooms = Array.from({ length: 9 }, (_, i) => room({ id: `r${i}` }));
    expect(pickRooms(rooms)).toHaveLength(4);
  });
});

describe('liveStatus', () => {
  it('is loading before the first response', () => {
    expect(liveStatus(false, false)).toBe('loading');
  });
  it('is an error only while nothing is known yet', () => {
    expect(liveStatus(false, true)).toBe('error');
    // A failed refresh keeps the last good numbers.
    expect(liveStatus(true, true)).toBe('ready');
  });
  it('is ready once known', () => {
    expect(liveStatus(true, false)).toBe('ready');
  });
});
