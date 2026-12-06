import { expect } from '@playwright/test';
import {
  test,
  navigateTo,
  mockSession,
  mockAllOnPage,
} from './fixtures/test-utils';
import { routes } from '../src/shared/config/routes';

test.describe('Matchmaking Queue', () => {
  test.beforeEach(async ({ page }) => {
    await mockAllOnPage(page);
    await mockSession(page);
  });

  test('should open matchmaking modal and support cancellation', async ({
    page,
  }) => {
    await navigateTo(page, routes.seaBattleLanding);

    const humanBtn = page.getByTestId('quickplay-human-button').first();
    await expect(humanBtn).toBeVisible();

    const modal = page.getByTestId('matchmaking-modal');
    await expect(async () => {
      await humanBtn.click({ force: true });
      await expect(modal).toBeVisible();
    }).toPass();

    const timer = page.getByTestId('matchmaking-timer');
    await expect(timer).toBeVisible();

    const cancelBtn = page.getByTestId('matchmaking-cancel');
    await expect(cancelBtn).toBeVisible();
    // force: modal buttons never pass the stability check on Linux WebKit.
    await cancelBtn.click({ force: true });

    await expect(modal).not.toBeVisible();
  });

  test('timer starts at 0:00 and counts up; Play vs AI is gold', async ({
    page,
  }) => {
    await navigateTo(page, routes.seaBattleLanding);
    const humanBtn = page.getByTestId('quickplay-human-button').first();
    await expect(humanBtn).toBeVisible();
    const modal = page.getByTestId('matchmaking-modal');
    await expect(async () => {
      await humanBtn.click({ force: true });
      await expect(modal).toBeVisible();
    }).toPass();

    const timer = page.getByTestId('matchmaking-timer');
    await expect(timer).toHaveText(/^\d+:\d{2}$/);
    await expect(timer).not.toHaveText(/-/);
    await expect(timer).toHaveText(/^0:0[0-2]$/);
    await expect(timer).toHaveText(/^0:0[1-9]$/, { timeout: 5_000 });

    const ai = page.getByTestId('matchmaking-play-ai');
    const bg = await ai.evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(bg).toContain('rgb(255, 232, 102)');
    const color = await ai.evaluate((el) => getComputedStyle(el).color);
    expect(color).toBe('rgb(26, 26, 26)');
  });

  test('should support minimizing to floating bar and expanding back', async ({
    page,
  }) => {
    await navigateTo(page, routes.seaBattleLanding);

    const humanBtn = page.getByTestId('quickplay-human-button').first();
    await expect(humanBtn).toBeVisible();

    const modal = page.getByTestId('matchmaking-modal');
    await expect(async () => {
      await humanBtn
        .evaluate((el) => el.scrollIntoView({ block: 'center' }))
        .catch(() => {});
      await humanBtn.click({ force: true });
      await expect(modal).toBeVisible();
    }).toPass();

    const minimizeBtn = page.getByTestId('matchmaking-minimize');
    await expect(minimizeBtn).toBeVisible();
    await minimizeBtn.click({ force: true });

    await expect(modal).not.toBeVisible();
    const floatingBar = page.getByTestId('matchmaking-floating-bar');
    await expect(floatingBar).toBeVisible();

    const expandBtn = page.getByTestId('matchmaking-expand');
    await expect(expandBtn).toBeVisible();
    await expandBtn.click({ force: true });

    await expect(floatingBar).not.toBeVisible();
    await expect(modal).toBeVisible();

    const cancelBtn = page.getByTestId('matchmaking-cancel');
    await cancelBtn.click({ force: true });
    await expect(modal).not.toBeVisible();
  });
});
