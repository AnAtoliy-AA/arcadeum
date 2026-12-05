import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { HomeLivePulse } from './HomeLivePulse';
import {
  useLiveStatsStore,
  type LiveRoomItem,
  type LiveStatsData,
} from '@/features/live-stats';
import { buildRoutes } from '@/shared/config/routes';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string | number>) =>
      params ? `${key}:${JSON.stringify(params)}` : key,
  }),
}));

vi.mock('@/shared/i18n/useLanguage', () => ({
  useLanguage: () => ({ locale: 'en', messages: {} }),
}));

vi.mock('@/shared/config/useRoutes', () => ({
  useRoutes: () => buildRoutes('en'),
}));

vi.mock('@/features/games/ui/GamePickerModal', () => ({
  GamePickerModal: ({ open }: { open: boolean }) =>
    open ? <div data-testid="game-picker-modal" /> : null,
}));

const routes = buildRoutes('en');

function room(over: Partial<LiveRoomItem>): LiveRoomItem {
  return {
    id: 'room-1',
    gameId: 'chess_v1',
    name: 'Friday blitz',
    hostId: 'h1',
    hostName: 'Secret Host',
    currentPlayers: 1,
    maxPlayers: 2,
    status: 'lobby',
    createdAt: '2026-12-06T00:00:00Z',
    ...over,
  };
}

const BUSY: LiveStatsData = {
  onlineUsers: 88,
  totalUsers: 500,
  totalMatches: 300,
  totalSubscribers: 25,
  platformSubscribers: {},
  activeGames: 6,
  activeGamesByGame: { chess_v1: 4, sea_battle_v1: 2 },
  waitingRooms: 3,
  waitingPlayers: 5,
  waitingQueues: { sea_battle_v1: 5 },
  matchesToday: 40,
  popularGames: [
    { gameId: 'tic_tac_toe_v1', activePlayers: 0, matchesCount: 12 },
  ],
  openRooms: [
    room({ id: 'lobby-1', hasPassword: true }),
    room({
      id: 'live-1',
      gameId: 'go_v1',
      name: 'Go night',
      status: 'in_progress',
      currentPlayers: 2,
    }),
  ],
  recentActivity: [],
};

const QUIET: LiveStatsData = {
  ...BUSY,
  onlineUsers: 3,
  activeGames: 0,
  activeGamesByGame: {},
  waitingRooms: 0,
  waitingPlayers: 0,
  waitingQueues: {},
  matchesToday: 0,
  popularGames: [],
  openRooms: [],
};

function setStats(stats: LiveStatsData, lastFetchedAt: number | null) {
  useLiveStatsStore.setState({
    stats,
    lastFetchedAt,
    // Block the mount-time fetch so tests keep the state they set.
    isLoading: true,
  });
}

describe('HomeLivePulse', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows the headline numbers', () => {
    setStats(BUSY, Date.now());
    render(<HomeLivePulse />);
    expect(screen.getByTestId('live-stat-online-value')).toHaveTextContent(
      '88',
    );
    expect(screen.getByTestId('live-stat-live-value')).toHaveTextContent('6');
    expect(screen.getByTestId('live-stat-searching-value')).toHaveTextContent(
      '5',
    );
    expect(screen.getByTestId('live-stat-today-value')).toHaveTextContent('40');
  });

  it('lists real rooms: join a lobby, watch a live match', () => {
    setStats(BUSY, Date.now());
    render(<HomeLivePulse />);
    const rows = screen.getAllByTestId('live-room');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('Friday blitz');
    expect(rows[0]).toHaveTextContent('home.liveRoomLocked');
    expect(within(rows[0]).getByTestId('live-room-join')).toHaveAttribute(
      'href',
      routes.gameRoom('lobby-1'),
    );
    expect(within(rows[1]).getByTestId('live-room-watch')).toHaveAttribute(
      'href',
      routes.gameRoom('live-1'),
    );
    // Host names are never shown (age policy: names may be private).
    expect(screen.queryByText(/Secret Host/)).toBeNull();
  });

  it('links to all rooms only when more exist than are shown', () => {
    setStats(BUSY, Date.now());
    render(<HomeLivePulse />);
    expect(screen.getByTestId('live-rooms-see-all')).toHaveAttribute(
      'href',
      routes.rooms,
    );
  });

  it('shows where people play, per game, each linking to that game', () => {
    setStats(BUSY, Date.now());
    render(<HomeLivePulse />);
    const rows = screen.getAllByTestId('live-game-row');
    expect(rows.map((r) => r.getAttribute('data-game'))).toEqual([
      'chess_v1',
      'sea_battle_v1',
      'tic_tac_toe_v1',
    ]);
    expect(rows[1]).toHaveTextContent('home.liveGameSearching:{"count":5}');
    expect(rows[2]).toHaveAttribute('href', '/en/games/tic-tac-toe');
  });

  it('offers distinct next steps when it is quiet', async () => {
    setStats(QUIET, Date.now());
    render(<HomeLivePulse />);
    expect(screen.getByTestId('live-rooms-empty')).toBeInTheDocument();
    expect(screen.getByTestId('live-create-room')).toHaveAttribute(
      'href',
      routes.gameCreate,
    );
    expect(screen.getByTestId('live-games-empty')).toBeInTheDocument();
    // Exactly one Quick Match on the widget (the footer).
    expect(screen.getAllByText('home.liveQuickMatchAction')).toHaveLength(1);
    expect(screen.queryByTestId('live-rooms-see-all')).toBeNull();
    // No duplicate "create room" in the footer when the panel offers it.
    expect(screen.queryByTestId('live-footer-create-room')).toBeNull();
    fireEvent.click(screen.getByTestId('live-play-bot'));
    expect(await screen.findByTestId('game-picker-modal')).toBeInTheDocument();
  });

  it('keeps one quick match and one rooms link in the footer', async () => {
    setStats(BUSY, Date.now());
    render(<HomeLivePulse />);
    expect(screen.getByTestId('live-view-all-rooms')).toHaveAttribute(
      'href',
      routes.rooms,
    );
    expect(screen.getByTestId('live-footer-create-room')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('live-quick-match'));
    expect(await screen.findByTestId('game-picker-modal')).toBeInTheDocument();
  });

  it('does not claim "nothing is happening" before the first response', () => {
    setStats(QUIET, null);
    render(<HomeLivePulse />);
    expect(screen.getByTestId('live-stat-online-value')).toHaveTextContent('-');
    expect(screen.queryByTestId('live-rooms-empty')).toBeNull();
    expect(screen.queryByTestId('live-games-empty')).toBeNull();
  });
});
