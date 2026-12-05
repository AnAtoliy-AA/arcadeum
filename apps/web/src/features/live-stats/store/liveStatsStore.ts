import { useCallback } from 'react';
import { create } from 'zustand';
import { resolveApiUrl } from '@/shared/lib/api-base';
import { useSocket } from '@/shared/lib/socket-hooks';

export interface LivePopularGame {
  gameId: string;
  activePlayers: number;
  matchesCount: number;
  matchesWeekCount?: number;
}

export interface LiveRoomItem {
  id: string;
  gameId: string;
  name: string;
  hostId: string;
  hostName: string;
  currentPlayers: number;
  maxPlayers: number;
  status: 'lobby' | 'in_progress';
  hasPassword?: boolean;
  visibility?: 'public' | 'unlisted' | 'private';
  createdAt: string;
}

export interface LiveActivityItem {
  id: string;
  type: 'victory' | 'streak' | 'room_created';
  gameId: string;
  username: string;
  detail?: string;
  timestamp: string;
}

export interface LiveStatsData {
  onlineUsers: number;
  totalUsers: number;
  totalMatches: number;
  totalSubscribers: number;
  platformSubscribers: Record<string, number>;
  activeGames: number;
  activeGamesByGame?: Record<string, number>;
  waitingRooms: number;
  waitingPlayers: number;
  waitingQueues?: Record<string, number>;
  matchesToday: number;
  popularGames: LivePopularGame[];
  openRooms: LiveRoomItem[];
  recentActivity: LiveActivityItem[];
}

const DEFAULT_STATS: LiveStatsData = {
  onlineUsers: 0,
  totalUsers: 0,
  totalMatches: 0,
  totalSubscribers: 0,
  platformSubscribers: {},
  activeGames: 0,
  activeGamesByGame: {},
  waitingRooms: 0,
  waitingPlayers: 0,
  waitingQueues: {},
  matchesToday: 0,
  popularGames: [],
  openRooms: [],
  recentActivity: [],
};

interface LiveStatsState {
  stats: LiveStatsData;
  isLoading: boolean;
  isPopoverOpen: boolean;
  lastFetchedAt: number | null;
  /** True when the last fetch failed (network error or non-OK response). */
  fetchError: boolean;
  fetchLiveStats: (force?: boolean) => Promise<void>;
  togglePopover: () => void;
  setPopoverOpen: (open: boolean) => void;
  applyWsStats: (data: Partial<LiveStatsData>) => void;
}

export const useLiveStatsStore = create<LiveStatsState>((set, get) => ({
  stats: DEFAULT_STATS,
  isLoading: false,
  isPopoverOpen: false,
  lastFetchedAt: null,
  fetchError: false,

  fetchLiveStats: async (force = false) => {
    const now = Date.now();
    const { lastFetchedAt, isLoading } = get();
    if (
      !force &&
      (isLoading || (lastFetchedAt && now - lastFetchedAt < 3000))
    ) {
      return;
    }

    set({ isLoading: true });
    try {
      const url = resolveApiUrl('/games/live-info');
      const response = await fetch(url, {
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      if (response.ok) {
        const data = (await response.json()) as Partial<LiveStatsData>;
        set((state) => ({
          stats: { ...state.stats, ...data },
          lastFetchedAt: Date.now(),
          fetchError: false,
        }));
      } else {
        set({ fetchError: true });
      }
    } catch {
      // Keep existing or default stats; the UI shows "unavailable".
      set({ fetchError: true });
    } finally {
      set({ isLoading: false });
    }
  },

  togglePopover: () => {
    set((state) => ({ isPopoverOpen: !state.isPopoverOpen }));
  },

  setPopoverOpen: (open: boolean) => {
    set({ isPopoverOpen: open });
  },

  applyWsStats: (data: Partial<LiveStatsData>) => {
    set((state) => {
      const stats = { ...state.stats, ...data };
      const changed = (Object.keys(data) as (keyof LiveStatsData)[]).some(
        (key) => stats[key] !== state.stats[key],
      );
      if (!changed) return state;
      return { stats, lastFetchedAt: Date.now(), fetchError: false };
    });
  },
}));

export function useLiveStatsWs(): void {
  const applyWsStats = useLiveStatsStore((s) => s.applyWsStats);

  const handler = useCallback(
    (payload: unknown) => {
      const data = payload as Partial<LiveStatsData> | null;
      if (!data || typeof data.onlineUsers !== 'number') return;
      applyWsStats(data);
    },
    [applyWsStats],
  );

  useSocket('games.live_stats', handler);
}
