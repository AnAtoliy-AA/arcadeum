import { expect, test, type Page } from '@playwright/test';
import { api, apiLogin, authHeaders, dismissLevelUp } from './helpers';

interface Me {
  xp: number;
}
interface Stats {
  totalGames: number;
}

/**
 * Journey: play a tic-tac-toe game against a bot to the end, then check that
 * XP and stats were awarded by the backend (not just rendered locally).
 */
test('plays a tic-tac-toe bot game to the end and XP/stats update', async ({
  page,
  request,
}) => {
  const { accessToken } = await apiLogin(request);
  const headers = authHeaders(accessToken);
  const readMe = async (): Promise<Me> =>
    (await (await request.get(api('/auth/me'), { headers })).json()) as Me;
  const readStats = async (): Promise<Stats> =>
    (await (
      await request.get(api('/games/stats'), { headers })
    ).json()) as Stats;

  const xpBefore = (await readMe()).xp;
  const gamesBefore = (await readStats()).totalGames;

  await page.goto('/en/games/tic-tac-toe');
  await dismissLevelUp(page);
  await page.getByTestId('quickplay-ai-button').first().click();
  await expect(page).toHaveURL(/\/rooms\/[a-f0-9]{24}/);

  // The lobby is pre-seeded with a bot; start the match.
  const start = page
    .locator(
      '[data-testid="start-with-bots-button"], [data-testid="start-duel-btn"]',
    )
    .first();
  await expect(start).toBeVisible();
  await start.click();

  await playUntilFinished(page);

  await expect(page.getByTestId('game-result-title')).toBeVisible();

  await expect
    .poll(async () => (await readStats()).totalGames, {
      message: 'games/stats totalGames should grow after a finished bot game',
      timeout: 45_000,
    })
    .toBeGreaterThan(gamesBefore);
  await expect
    .poll(async () => (await readMe()).xp, {
      message: 'auth/me xp should grow after a finished bot game',
      timeout: 45_000,
    })
    .toBeGreaterThan(xpBefore);
});

/** Clicks any empty cell on our turn until the result modal shows up. */
async function playUntilFinished(page: Page): Promise<void> {
  const result = page.getByTestId('game-result-modal');
  const emptyEnabled = page.locator(
    '[data-testid^="ttt-cell-"]:not([disabled])[aria-label$="empty"]',
  );
  await expect(page.getByTestId('ttt-board')).toBeVisible();
  await expect
    .poll(
      async () => {
        if (await result.isVisible()) return 'finished';
        if ((await emptyEnabled.count()) > 0) {
          await emptyEnabled
            .first()
            .click({ timeout: 2_000 })
            .catch(() => undefined);
        }
        return 'playing';
      },
      { message: 'game should reach the result modal', timeout: 60_000 },
    )
    .toBe('finished');
}
