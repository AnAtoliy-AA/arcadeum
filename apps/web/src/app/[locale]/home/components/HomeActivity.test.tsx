import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { HomeActivity } from './HomeActivity';
import * as activityApi from '@/shared/api/activity';
import type { ActivityFeedItem } from '@/shared/api/activity';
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

vi.mock('@/shared/ui/PlayerAvatar', () => ({
  EquippedPlayerAvatar: ({ name }: { name: string }) => (
    <span data-testid="avatar">{name}</span>
  ),
}));

vi.mock('@/shared/api/activity', async (orig) => ({
  ...(await orig<typeof import('@/shared/api/activity')>()),
  fetchActivityFeed: vi.fn(),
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

const ALICE = {
  kind: 'user' as const,
  name: 'Alice',
  profileId: 'u-alice',
  avatarId: null,
  frameId: null,
  role: null,
};
const BOT = { ...ALICE, kind: 'bot' as const, name: null, profileId: null };

function result(
  id: string,
  over: Partial<ActivityFeedItem> = {},
): ActivityFeedItem {
  return {
    id,
    type: 'game_completed',
    timestamp: new Date().toISOString(),
    gameId: 'chess_v1',
    actor: ALICE,
    opponents: [BOT],
    teammates: [],
    result: 'win',
    endReason: null,
    score: null,
    ratingDelta: null,
    replayId: null,
    achievement: null,
    level: null,
    streak: null,
    tournament: null,
    ...over,
  };
}

const feedMock = vi.mocked(activityApi.fetchActivityFeed);

function setStats(
  stats: LiveStatsData,
  lastFetchedAt: number | null,
  fetchError = false,
) {
  useLiveStatsStore.setState({
    stats,
    lastFetchedAt,
    fetchError,
    // Block the mount-time fetch so tests keep the state they set.
    isLoading: true,
  });
}

describe('HomeActivity', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    feedMock.mockResolvedValue({ items: [], hasMore: false });
  });

  it('shows one section with both panels at once (no tabs)', async () => {
    setStats(BUSY, Date.now());
    render(<HomeActivity />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'home.activityTitle',
    );
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.getByTestId('activity-play-now')).toBeInTheDocument();
    expect(screen.getByTestId('activity-just-finished')).toBeInTheDocument();
    await screen.findByTestId('just-finished-empty');
  });

  it('shows each number with a label and a hint', () => {
    setStats(BUSY, Date.now());
    render(<HomeActivity />);
    expect(screen.getByTestId('live-stat-online-value')).toHaveTextContent(
      '88',
    );
    expect(screen.getByTestId('live-stat-live-value')).toHaveTextContent('6');
    expect(screen.getByTestId('live-stat-searching-value')).toHaveTextContent(
      '5',
    );
    expect(screen.getByTestId('live-stat-today-value')).toHaveTextContent('40');
    const online = screen.getByTestId('live-stat-online');
    expect(online).toHaveTextContent('home.liveStatOnline');
    expect(online).toHaveTextContent('home.activityHintOnline');
  });

  it('shows real zeros once loaded, dashes only while loading', () => {
    setStats(QUIET, Date.now());
    const { unmount } = render(<HomeActivity />);
    expect(screen.getByTestId('live-stat-live-value')).toHaveTextContent('0');
    unmount();
    setStats(QUIET, null);
    render(<HomeActivity />);
    expect(screen.getByTestId('live-stat-live-value')).toHaveTextContent('-');
    expect(screen.getByTestId('play-now-skeleton')).toBeInTheDocument();
    expect(screen.queryByTestId('play-now-quiet')).toBeNull();
  });

  it('says "unavailable" and offers Retry when live numbers fail', () => {
    setStats(QUIET, null, true);
    const fetchLiveStats = vi.fn().mockResolvedValue(undefined);
    useLiveStatsStore.setState({ fetchLiveStats });
    render(<HomeActivity />);
    expect(screen.getByTestId('live-stat-online-value')).toHaveTextContent(
      'home.activityStatUnavailable',
    );
    fireEvent.click(screen.getByTestId('play-now-error-retry'));
    expect(fetchLiveStats).toHaveBeenCalledWith(true);
  });

  it('lists rooms by game: join an open room, watch a live match', () => {
    setStats(BUSY, Date.now());
    render(<HomeActivity />);
    const rows = screen.getAllByTestId('live-room');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('home.liveRoomWaiting');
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

  it('shows busy games as links to each game', () => {
    setStats(BUSY, Date.now());
    render(<HomeActivity />);
    const rows = screen.getAllByTestId('live-game-row');
    expect(rows.map((r) => r.getAttribute('data-game'))).toEqual([
      'chess_v1',
      'sea_battle_v1',
      'tic_tac_toe_v1',
    ]);
    expect(rows[1]).toHaveTextContent('home.liveGameSearching:{"count":5}');
    expect(rows[2]).toHaveAttribute('href', '/en/games/tic-tac-toe');
  });

  it('has one primary Quick Match and no duplicate actions', async () => {
    setStats(QUIET, Date.now());
    render(<HomeActivity />);
    expect(screen.getByTestId('play-now-quiet')).toBeInTheDocument();
    expect(screen.getAllByText('home.liveQuickMatchAction')).toHaveLength(1);
    expect(screen.queryByTestId('live-play-bot')).toBeNull();
    expect(screen.getByTestId('live-create-room')).toHaveAttribute(
      'href',
      routes.gameCreate,
    );
    expect(screen.getByTestId('live-view-all-rooms')).toHaveAttribute(
      'href',
      routes.rooms,
    );
    fireEvent.click(screen.getByTestId('live-quick-match'));
    expect(await screen.findByTestId('game-picker-modal')).toBeInTheDocument();
  });

  it('counts rooms in "View all rooms" once known', () => {
    setStats(BUSY, Date.now());
    render(<HomeActivity />);
    expect(screen.getByTestId('live-view-all-rooms')).toHaveTextContent(
      'home.activityViewAllRoomsCount:{"count":9}',
    );
  });

  it('lists the latest five results as sentences, linking to the full feed', async () => {
    setStats(QUIET, Date.now());
    feedMock.mockResolvedValue({
      items: [
        result('r1', { replayId: 'rp-1' }),
        result('r2', { result: 'loss' }),
        result('r3', { result: 'draw' }),
        result('r4', {
          type: 'achievement_unlocked',
          gameId: null,
          opponents: [],
          result: null,
          achievement: { id: 'a', name: 'First Blood' },
        }),
        result('r5'),
        result('r6'),
      ],
      hasMore: true,
    });
    render(<HomeActivity />);
    const rows = await screen.findAllByTestId('activity-compact-row');
    expect(rows).toHaveLength(5);
    expect(rows[0]).toHaveTextContent('Alice');
    expect(rows[0]).toHaveTextContent(
      'home.activityRow.beat:{"names":"home.activityFeed.bot","game":"games.chess_v1.name"}',
    );
    expect(
      within(rows[0]).getByTestId('activity-action-replay'),
    ).toHaveAttribute('href', '/en/replay/rp-1');
    expect(rows[1]).toHaveTextContent('home.activityRow.lostTo');
    expect(rows[2]).toHaveTextContent('home.activityRow.drewWith');
    expect(rows[3]).toHaveTextContent(
      'home.activityRow.achievement:{"name":"First Blood"}',
    );
    expect(screen.getByTestId('activity-see-all-results')).toHaveAttribute(
      'href',
      routes.activity,
    );
  });

  it('shows a compact error with Retry when results fail', async () => {
    setStats(QUIET, Date.now());
    feedMock.mockRejectedValueOnce(new Error('x'));
    render(<HomeActivity />);
    fireEvent.click(await screen.findByTestId('just-finished-error-retry'));
    expect(
      await screen.findByTestId('just-finished-empty'),
    ).toBeInTheDocument();
    expect(feedMock).toHaveBeenCalledTimes(2);
  });
});
