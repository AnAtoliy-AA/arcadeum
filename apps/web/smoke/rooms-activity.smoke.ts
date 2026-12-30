import { expect, test } from '@playwright/test';
import { BROKEN_TEXT, api } from './helpers';

interface RoomsResponse {
  rooms: Array<{ playerCount: number; maxPlayers?: number | null }>;
  total: number;
}

test.describe('Live data pages', () => {
  test('rooms page shows real counts', async ({ page, request }) => {
    const roomsResponse = page.waitForResponse(
      (r) => /\/games\/rooms(\?|$)/.test(r.url()) && r.status() === 200,
    );
    await page.goto('/en/rooms');
    const data = (await (await roomsResponse).json()) as RoomsResponse;

    const cards = page.getByTestId('room-card');
    if (data.rooms.length > 0) {
      await expect(cards.first()).toBeVisible();
      expect(await cards.count()).toBeLessThanOrEqual(data.rooms.length);
      const seats = await page.getByTestId('room-card-seats').allInnerTexts();
      for (const s of seats) expect(s).toMatch(/\d/);
    } else {
      await expect(cards).toHaveCount(0);
    }
    await expect(page.locator('body')).not.toContainText(BROKEN_TEXT);

    const live = await request.get(api('/games/live-info'));
    expect(live.ok()).toBe(true);
    const stats = (await live.json()) as Record<string, number>;
    for (const key of ['onlineUsers', 'waitingRooms', 'activeGames']) {
      expect(Number.isInteger(stats[key]) && stats[key] >= 0, key).toBe(true);
    }
  });

  test('home Activity loads', async ({ page }) => {
    const feed = page.waitForResponse(
      (r) =>
        r.url().includes('/activity/feed') && r.request().method() === 'GET',
    );
    await page.goto('/en');
    const panel = page.getByTestId('activity-just-finished');
    await panel.scrollIntoViewIfNeeded();
    await expect(panel).toBeVisible();
    expect((await feed).status()).toBeLessThan(300);
    // Loaded means: not stuck on an error retry and no broken values.
    await expect(page.getByTestId('just-finished-error-retry')).toHaveCount(0);
    await expect(panel).not.toContainText(BROKEN_TEXT);

    await page.goto('/en/activity');
    await expect(page.getByTestId('activity-page')).toBeVisible();
  });
});
