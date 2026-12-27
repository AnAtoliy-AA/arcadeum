import { expect, test } from '@playwright/test';
import { consentCookie } from '../e2e/fixtures/utils/consent';
import { readSmokeEnv } from './env';

// This journey is not about the banner, so start with a stored choice.
test.use({
  storageState: {
    cookies: [consentCookie(readSmokeEnv().baseUrl)],
    origins: [],
  },
});

// A gem-priced item present in the seeded shop catalog.
const ITEM_ID = 'aura-violet';

/**
 * Journey: a signed-out visitor pressing "Buy with ARC" must be asked to
 * sign in and never reach the payment flow. The request that would create a
 * payment is aborted, so this can never create a payment or transaction.
 */
test('signed-out Buy with ARC asks to sign in', async ({ page }) => {
  let createCalls = 0;
  await page.route('**/solana/pay/create', (route) => {
    createCalls += 1;
    return route.abort();
  });
  // Make the ARC buttons render regardless of the target's token config.
  // Read-only config responses only; nothing is created.
  await page.route('**/solana/pricing', (route) =>
    route.fulfill({
      json: {
        arcUsdPrice: 0.01,
        priceStatus: 'ok',
        priceSource: 'smoke',
        priceAgeSeconds: 1,
        gemToUsdRate: 0.1,
        discountPercent: 20,
        gemsAllowArc: true,
        shopAllowArc: true,
      },
    }),
  );
  await page.route('**/solana/config', (route) =>
    route.fulfill({
      json: {
        configured: true,
        mintAddress: '7aRVHPcJnsGWBZMNe2igQsLQmQb4LCCtpuiJgxHjpump',
        poolAddress: 'smoke-pool',
        decimals: 6,
      },
    }),
  );
  await page.goto('/en/shop');
  await expect(page.getByTestId('shop-signin-banner')).toBeVisible();

  const arcButton = page.getByTestId(`shop-card-arc-${ITEM_ID}`).first();
  await expect(arcButton).toBeVisible();
  await arcButton.evaluate((el: HTMLElement) => el.click());

  await expect(page.getByTestId('sign-in-prompt-dialog')).toBeVisible();
  await expect(page.getByTestId('arc-create-error')).toHaveCount(0);
  expect(createCalls).toBe(0);
});
