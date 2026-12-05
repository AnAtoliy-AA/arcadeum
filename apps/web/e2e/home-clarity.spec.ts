import { expect } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';

const ZERO_STATS = {
  onlineUsers: 0,
  totalUsers: 10,
  totalMatches: 10,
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

const BUSY_STATS = {
  ...ZERO_STATS,
  onlineUsers: 12,
  activeGames: 1,
  activeGamesByGame: { chess_v1: 1 },
  waitingRooms: 1,
  waitingPlayers: 2,
  waitingQueues: { sea_battle_v1: 2 },
  matchesToday: 9,
  popularGames: [{ gameId: 'chess_v1', activePlayers: 0, matchesCount: 9 }],
  openRooms: [
    {
      id: 'e2e-lobby',
      gameId: 'sea_battle_v1',
      name: 'E2E lobby',
      hostId: 'h1',
      hostName: 'Host',
      currentPlayers: 1,
      maxPlayers: 2,
      status: 'lobby',
      visibility: 'public',
      createdAt: '2026-12-06T00:00:00Z',
    },
    {
      id: 'e2e-live',
      gameId: 'chess_v1',
      name: 'E2E live',
      hostId: 'h2',
      hostName: 'Host',
      currentPlayers: 2,
      maxPlayers: 2,
      status: 'in_progress',
      visibility: 'public',
      createdAt: '2026-12-06T00:00:00Z',
    },
  ],
};

test.describe('Home page clarity (empty states and 360px)', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/games/live-info', (route) =>
      route.fulfill({ json: ZERO_STATS }),
    );
    // Socket pushes of real stats would replace the mocked payload.
    await page.routeWebSocket('**/socket.io/**', (ws) => ws.close());
  });

  test('a quiet platform explains itself with one clear next step', async ({
    page,
  }) => {
    await navigateTo(page, '/en');
    const section = page.getByTestId('home-activity-section');
    await expect(section).toBeVisible();
    await expect(section.getByRole('tablist')).toHaveCount(0);

    // Real zeros once loaded, each with a plain label.
    await expect(page.getByTestId('live-stat-online-value')).toHaveText('0');
    await expect(page.getByTestId('live-stat-online')).toContainText(
      'online now',
    );
    await expect(page.getByTestId('play-now-quiet')).toContainText(
      'Nobody is waiting right now',
    );
    // One Quick Match, no second button that does the same thing.
    await expect(page.getByTestId('live-quick-match')).toHaveCount(1);
    await expect(page.getByTestId('live-play-bot')).toHaveCount(0);
    await expect(page.getByTestId('live-create-room')).toHaveAttribute(
      'href',
      '/en/games/create',
    );
    await expect(page.getByTestId('live-view-all-rooms')).toHaveAttribute(
      'href',
      '/en/rooms',
    );
    // Results still show next to the quiet live panel.
    await expect(page.getByTestId('activity-just-finished')).toBeVisible();
  });

  test('a busy platform lists rooms to join or watch and games to play', async ({
    page,
  }) => {
    await page.route('**/games/live-info', (route) =>
      route.fulfill({ json: BUSY_STATS }),
    );
    await navigateTo(page, '/en');
    const rooms = page.getByTestId('live-room');
    await expect(rooms).toHaveCount(2);
    await expect(rooms.first().getByTestId('live-room-join')).toHaveAttribute(
      'href',
      '/en/rooms/e2e-lobby',
    );
    await expect(rooms.nth(1).getByTestId('live-room-watch')).toHaveAttribute(
      'href',
      '/en/rooms/e2e-live',
    );
    const games = page.getByTestId('live-game-row');
    await expect(games.first()).toHaveAttribute('data-game', 'chess_v1');
    await expect(games.first()).toContainText('1 live');
    await expect(games.first()).toHaveAttribute('href', /\/en\/games\/chess/);
  });

  test('home page has no horizontal overflow at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await navigateTo(page, '/en');
    await expect(page.getByTestId('home-activity-section')).toBeVisible();

    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      return doc.scrollWidth - doc.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(0);

    const box = await page.getByTestId('activity-play-now').boundingBox();
    expect(box).not.toBeNull();
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(360);
  });
});
