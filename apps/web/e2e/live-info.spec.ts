import { expect } from '@playwright/test';
import {
  test,
  navigateTo,
  ensureNavigationVisible,
} from './fixtures/test-utils';

const OPEN_LOBBY_STATS = {
  onlineUsers: 5,
  totalUsers: 10,
  totalMatches: 10,
  totalSubscribers: 0,
  platformSubscribers: {},
  activeGames: 1,
  waitingRooms: 2,
  waitingPlayers: 1,
  matchesToday: 3,
  popularGames: [],
  openRooms: [
    {
      id: 'e2e-open-lobby',
      gameId: 'chess_v1',
      name: 'E2E open lobby',
      hostId: 'h1',
      hostName: 'Host',
      currentPlayers: 1,
      maxPlayers: 2,
      status: 'lobby',
      visibility: 'public',
      createdAt: '2026-12-06T00:00:00Z',
    },
  ],
  recentActivity: [],
};

test.describe('Live Platform Info & Online Users', () => {
  test.beforeEach(async ({ page }) => {
    await navigateTo(page, '/en');
  });

  test('should render live pulse badge in navigation header', async ({
    page,
  }) => {
    await ensureNavigationVisible(page);
    const badge = page.getByTestId('header-live-pulse-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toContainText(/\d+/);
  });

  test('should open and close live activity popover from header badge', async ({
    page,
  }) => {
    await ensureNavigationVisible(page);
    const badge = page.getByTestId('header-live-pulse-badge');
    await expect(badge).toBeVisible();

    const popover = page.getByTestId('live-activity-popover');
    // Retry the click: it can land before React hydrates and be lost.
    await expect(async () => {
      await badge.click();
      await expect(popover).toBeVisible({ timeout: 3000 });
    }).toPass({ timeout: 20000 });

    const closeButton = popover.getByRole('button', { name: 'Close' });
    await closeButton.click();
    await expect(popover).toBeHidden();
  });

  test('should render home activity section with real-time stat counters', async ({
    page,
  }) => {
    const liveSection = page.getByTestId('home-activity-section');
    await expect(liveSection).toBeVisible();

    for (const id of ['online', 'live', 'searching', 'today']) {
      const value = page.getByTestId(`live-stat-${id}-value`);
      await expect(value).toBeVisible();
      await expect(value).toContainText(/\d+/);
    }
    await expect(page.getByTestId('activity-play-now')).toBeVisible();
    await expect(page.getByTestId('activity-just-finished')).toBeVisible();
  });

  test('joins an open lobby straight from the home widget', async ({
    page,
  }) => {
    // Serve a complete, fixed payload with one open lobby. Not
    // route.fetch() + patch: relaying the real response was flaky on WebKit.
    await page.route('**/games/live-info', (route) =>
      route.fulfill({ json: OPEN_LOBBY_STATS }),
    );
    // The BE also broadcasts full stats over the games socket
    // ('games.live_stats') whenever anyone connects/disconnects, and the app
    // applies them over the fetched ones. With zero real lobbies that would
    // empty the list mid-test. Close the real socket so
    // the mocked fetch is the only source of stats.
    await page.routeWebSocket('**/socket.io/**', (ws) => ws.close());
    await navigateTo(page, '/en');

    const join = page.getByTestId('live-room-join');
    await expect(join).toBeVisible();
    await expect(join).toHaveAttribute('href', '/en/rooms/e2e-open-lobby');
    await expect(async () => {
      await join.click();
      await expect(page).toHaveURL(/\/rooms\/e2e-open-lobby/);
    }).toPass();
  });

  test('should render live stats on game landing page', async ({ page }) => {
    await navigateTo(page, '/games/sea-battle');
    const liveStats = page.getByTestId('game-landing-live-stats');
    await expect(liveStats).toBeVisible();

    const openLobbies = page.getByTestId('landing-live-open-lobbies');
    await expect(openLobbies).toBeVisible();

    const waitingPlayers = page.getByTestId('landing-live-waiting-players');
    await expect(waitingPlayers).toBeVisible();

    const activeMatches = page.getByTestId('landing-live-active-matches');
    await expect(activeMatches).toBeVisible();
  });

  test('should allow filtering by in_progress status and clearing filters', async ({
    page,
  }) => {
    await navigateTo(page, '/rooms');
    const filtersContainer = page.getByTestId('games-filters-container');
    await expect(filtersContainer).toBeVisible();

    const statusDropdown = filtersContainer.getByTestId(
      'rooms-filter-status-dropdown',
    );
    await expect(statusDropdown).toBeVisible();
    await statusDropdown.click();

    const inProgressBtn = page.getByRole('checkbox', {
      name: /In Progress|Идут матчи|En curso|En cours|Ідуць матчы/i,
    });
    await expect(inProgressBtn).toBeVisible();
    await expect(async () => {
      await inProgressBtn.click();
      await expect(page).toHaveURL(/.*status=in_progress.*/);
    }).toPass();

    await statusDropdown.click();

    const clearAllBtn = page.getByTestId('rooms-filter-clear-all');
    await expect(clearAllBtn).toBeVisible();
    await expect(async () => {
      await clearAllBtn.click();
      await expect(page).toHaveURL(/^((?!status=).)*$/);
    }).toPass();
  });

  test('should be fully visible without cutting off on mobile viewport and coordinate with mobile menu', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await navigateTo(page, '/');

    const badge = page.getByTestId('header-live-pulse-badge');
    await expect(badge).toBeVisible();

    const popover = page.getByTestId('live-activity-popover');
    // Retry the click: it can land before React hydrates and be lost.
    await expect(async () => {
      await badge.click();
      await expect(popover).toBeVisible({ timeout: 3000 });
    }).toPass({ timeout: 20000 });

    const box = await popover.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(375);
    }

    const menuButton = page.getByTestId('mobile-menu-button');
    await expect(menuButton).toBeVisible();
    await menuButton.click();

    await expect(popover).toBeHidden();
    const mobileNav = page.getByTestId('mobile-nav');
    await expect(mobileNav).toBeVisible();

    await badge.click();
    await expect(popover).toBeVisible();
    await expect(mobileNav).toBeHidden();
  });
});
