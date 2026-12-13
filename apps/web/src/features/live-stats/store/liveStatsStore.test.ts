import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useLiveStatsStore } from './liveStatsStore';

describe('liveStatsStore', () => {
  beforeEach(() => {
    useLiveStatsStore.setState({
      stats: {
        onlineUsers: 1,
        totalUsers: 10,
        totalMatches: 20,
        totalSubscribers: 5,
        platformSubscribers: { discord: 3 },
        activeGames: 0,
        waitingRooms: 0,
        waitingPlayers: 0,
        matchesToday: 0,
        popularGames: [],
        openRooms: [],
        recentActivity: [],
      },
      isLoading: false,
      isPopoverOpen: false,
      lastFetchedAt: null,
      fetchError: false,
    });
  });

  it('should initialize with default stats', () => {
    const { stats, isPopoverOpen } = useLiveStatsStore.getState();
    expect(stats.onlineUsers).toBe(1);
    expect(isPopoverOpen).toBe(false);
  });

  it('should toggle popover visibility', () => {
    useLiveStatsStore.getState().togglePopover();
    expect(useLiveStatsStore.getState().isPopoverOpen).toBe(true);
    useLiveStatsStore.getState().togglePopover();
    expect(useLiveStatsStore.getState().isPopoverOpen).toBe(false);
  });

  it('should set popover explicitly', () => {
    useLiveStatsStore.getState().setPopoverOpen(true);
    expect(useLiveStatsStore.getState().isPopoverOpen).toBe(true);
    useLiveStatsStore.getState().setPopoverOpen(false);
    expect(useLiveStatsStore.getState().isPopoverOpen).toBe(false);
  });

  it('should update live stats via applyWsStats', () => {
    useLiveStatsStore.getState().applyWsStats({
      onlineUsers: 120,
      totalUsers: 0,
      totalMatches: 0,
      totalSubscribers: 0,
      platformSubscribers: {},
      activeGames: 18,
      waitingRooms: 0,
      waitingPlayers: 0,
      matchesToday: 0,
      popularGames: [],
      openRooms: [],
      recentActivity: [],
    });
    const { stats } = useLiveStatsStore.getState();
    expect(stats.onlineUsers).toBe(120);
    expect(stats.activeGames).toBe(18);
  });

  it('should merge partial websocket payloads over existing stats', () => {
    useLiveStatsStore.getState().applyWsStats({ onlineUsers: 7 });
    const { stats } = useLiveStatsStore.getState();
    expect(stats.onlineUsers).toBe(7);
    expect(stats.totalUsers).toBe(10);
    expect(stats.platformSubscribers).toEqual({ discord: 3 });
  });

  it('should fetch live stats from endpoint', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        onlineUsers: 250,
        activeGames: 30,
        waitingRooms: 8,
        waitingPlayers: 5,
        matchesToday: 150,
        popularGames: [
          { gameId: 'chess_v1', activePlayers: 50, matchesCount: 40 },
        ],
        openRooms: [],
        recentActivity: [],
      }),
    });

    await useLiveStatsStore.getState().fetchLiveStats();
    const { stats, isLoading } = useLiveStatsStore.getState();
    expect(isLoading).toBe(false);
    expect(stats.onlineUsers).toBe(250);
    expect(stats.activeGames).toBe(30);
  });

  it('flags a failed fetch and clears the flag on the next success', async () => {
    global.fetch = vi.fn().mockRejectedValueOnce(new Error('offline'));
    await useLiveStatsStore.getState().fetchLiveStats(true);
    expect(useLiveStatsStore.getState().fetchError).toBe(true);
    expect(useLiveStatsStore.getState().lastFetchedAt).toBeNull();

    global.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, json: async () => ({}) });
    await useLiveStatsStore.getState().fetchLiveStats(true);
    expect(useLiveStatsStore.getState().fetchError).toBe(true);

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ onlineUsers: 3 }),
    });
    await useLiveStatsStore.getState().fetchLiveStats(true);
    expect(useLiveStatsStore.getState().fetchError).toBe(false);
    expect(useLiveStatsStore.getState().stats.onlineUsers).toBe(3);
  });
});
