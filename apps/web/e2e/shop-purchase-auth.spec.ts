/**
 * Purchase guard: a signed-out user who presses "Buy with ARC" must get a
 * sign-in prompt, never the payment flow ("Failed to create the payment
 * request"). After signing in they land back on the shop and the same ARC
 * checkout reopens at its compliance step (risk acknowledgement), so the
 * age policy / risk gates still apply.
 *
 * Runs against the real e2e backend (seeded shop catalog, real sign-in).
 * Every ARC endpoint is mocked; /solana/pay/create must never be called, so
 * no payment request or crypto transaction can be created.
 */
import { expect, type Page } from '@playwright/test';
import { test, navigateTo, handleRoute } from './fixtures/test-utils';
import { createRealUser } from './fixtures/arcade-pet-real';

// Seeded gem-priced shop item (apps/be/src/shop/lib/shop-catalog.auras.ts).
const ITEM_ID = 'aura-violet';
// Password of the e2e users created by createRealUser (test fixture only).
const E2E_PASSWORD = 'Passw0rd!Test1';
const SHOTS_DIR = process.env.ARC_AUTH_SHOTS_DIR;

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS_DIR) return;
  await page.screenshot({ path: `${SHOTS_DIR}/${name}.png` });
}

async function mockArc(page: Page): Promise<{ createCalls: () => number }> {
  let creates = 0;
  await page.route('**/solana/pricing', (route) =>
    handleRoute(route, {
      arcUsdPrice: 0.01,
      priceStatus: 'ok',
      priceSource: 'e2e',
      priceAgeSeconds: 1,
      gemToUsdRate: 0.1,
      discountPercent: 20,
      gemsAllowArc: true,
      shopAllowArc: true,
    }),
  );
  await page.route('**/solana/config', (route) =>
    handleRoute(route, {
      configured: true,
      mintAddress: '7aRVHPcJnsGWBZMNe2igQsLQmQb4LCCtpuiJgxHjpump',
      poolAddress: 'e2e-pool',
      decimals: 6,
    }),
  );
  await page.route('**/payments/arc-risk-ack', (route) =>
    route.request().method() === 'GET'
      ? handleRoute(route, { acknowledged: false })
      : route.fulfill({ status: 500, json: { message: 'not in e2e' } }),
  );
  await page.route('**/solana/pay/create', (route) => {
    creates += 1;
    return route.fulfill({ status: 500, json: { message: 'blocked in e2e' } });
  });
  // The level-up rewards prompt could cover the checkout: report none.
  await page.route('**/xp/level-rewards', (route) =>
    route.request().method() === 'GET'
      ? handleRoute(route, {
          currentLevel: 1,
          claimedLevel: 1,
          unclaimedLevels: [],
          pendingCoins: 0,
          pendingBadges: [],
        })
      : route.continue(),
  );
  return { createCalls: () => creates };
}

test.describe('Shop purchase requires a session', () => {
  test('signed-out Buy with ARC -> sign in -> back on the item', async ({
    page,
    request,
  }) => {
    // Credentials only: the browser itself stays signed out.
    const user = await createRealUser(request, 'arcauth');
    const arc = await mockArc(page);

    await navigateTo(page, '/en/shop');
    await expect(page.getByTestId('shop-signin-banner')).toBeVisible();

    const arcButton = page.getByTestId(`shop-card-arc-${ITEM_ID}`).first();
    await expect(arcButton).toBeVisible();
    await arcButton.scrollIntoViewIfNeeded();
    await shot(page, '01-signed-out-shop');
    await arcButton.evaluate((el: HTMLElement) => el.click());

    // Sign-in prompt, not the payment flow.
    const dialog = page.getByTestId('sign-in-prompt-dialog');
    await expect(dialog).toBeVisible();
    await expect(page.getByTestId('arc-create-error')).toHaveCount(0);
    await expect(page.getByTestId('arc-risk-ack-panel')).toHaveCount(0);
    expect(arc.createCalls()).toBe(0);
    await shot(page, '02-sign-in-prompt');

    await page.getByTestId('sign-in-required-cta').click();
    await expect(page).toHaveURL(/\/auth\?returnTo=/);
    const returnTo = new URL(page.url()).searchParams.get('returnTo');
    expect(returnTo).toBe(`/en/shop?resume=arc%3A${ITEM_ID}`);

    await page
      .getByTestId('auth-email-input')
      .fill(`${user.username}@example.com`);
    await page.getByTestId('auth-password-input').fill(E2E_PASSWORD);
    await shot(page, '03-auth-with-return');
    await page.getByTestId('auth-submit-button').click();

    // Back on the shop, resume param consumed, the ARC checkout reopened at
    // the risk acknowledgement (compliance still applies after sign-in).
    await expect(page).toHaveURL(/\/en\/shop$/, { timeout: 20_000 });
    await expect(page.getByTestId('arc-risk-ack-panel')).toBeVisible();
    await expect(page.getByTestId('sign-in-prompt-dialog')).toHaveCount(0);
    expect(arc.createCalls()).toBe(0);
    await shot(page, '04-back-on-item-risk-step');
  });

  test('Cancel closes the prompt and starts no payment', async ({ page }) => {
    const arc = await mockArc(page);
    await navigateTo(page, '/en/shop');
    const arcButton = page.getByTestId(`shop-card-arc-${ITEM_ID}`).first();
    await expect(arcButton).toBeVisible();
    await arcButton.evaluate((el: HTMLElement) => el.click());
    await expect(page.getByTestId('sign-in-prompt-dialog')).toBeVisible();
    await page.getByTestId('sign-in-required-cancel').click();
    await expect(page.getByTestId('sign-in-prompt-dialog')).toHaveCount(0);
    expect(arc.createCalls()).toBe(0);
  });
});
