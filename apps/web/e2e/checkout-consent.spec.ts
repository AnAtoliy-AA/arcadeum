/**
 * Checkout compliance against the real e2e backend:
 * - the PayPal gem checkout shows a review step (total, tax line,
 *   virtual-currency notice) with an unticked withdrawal-waiver box
 * - the backend refuses gem orders without the consents
 * - the backend refuses ARC payment requests before the ARC risk
 *   acknowledgement, which needs all three confirmations
 */
import { expect, type APIRequestContext } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';
import {
  beUrl,
  createRealUser,
  useRealSession,
} from './fixtures/arcade-pet-real';

const JSON_HEADERS = {
  'content-type': 'application/json',
  'x-requested-with': 'XMLHttpRequest',
};

/** Payments are age-gated (AgePolicy): test buyers declare an adult age. */
async function declareAdult(
  request: APIRequestContext,
  accessToken: string,
): Promise<void> {
  const res = await request.post(`${beUrl()}/age/declaration`, {
    headers: { ...JSON_HEADERS, authorization: `Bearer ${accessToken}` },
    data: { birthYear: 1990, birthMonth: 1 },
  });
  // createRealUser already declares an adult birth date at sign-up; a second
  // declaration is refused with 409 and the user is an adult either way.
  expect(res.ok() || res.status() === 409).toBe(true);
}

/**
 * Registers a user WITHOUT a birth date (legacy-style account), so the age
 * policy sees them as undeclared. createRealUser always declares 1990.
 */
async function createUndeclaredUser(
  request: APIRequestContext,
): Promise<string> {
  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  const username = `ckund${suffix}`.slice(0, 24);
  const email = `${username}@example.com`;
  const password = 'Passw0rd!Test1';
  const registered = await request.post(`${beUrl()}/auth/register`, {
    headers: JSON_HEADERS,
    data: { email, username, password },
  });
  expect(registered.ok()).toBe(true);
  const login = await request.post(`${beUrl()}/auth/login`, {
    headers: JSON_HEADERS,
    data: { email, password },
  });
  expect(login.ok()).toBe(true);
  return ((await login.json()) as { accessToken: string }).accessToken;
}

const WAIVER =
  'I want my purchase delivered immediately. I understand that I lose my right of withdrawal once delivery starts.';

test.describe('Checkout consent', () => {
  test('gem checkout requires the review step and the waiver box', async ({
    page,
    request,
  }) => {
    const user = await createRealUser(request, 'ckout');
    await declareAdult(request, user.accessToken);
    // The level-up rewards prompt opens asynchronously after
    // GET /xp/level-rewards and could cover the inline checkout. Report
    // nothing pending so it never opens for this buyer.
    await page.route('**/xp/level-rewards', async (route) => {
      if (route.request().method() !== 'GET') return route.continue();
      await route.fulfill({
        json: {
          currentLevel: 1,
          claimedLevel: 1,
          unclaimedLevels: [],
          pendingCoins: 0,
          pendingBadges: [],
        },
      });
    });
    // Narrow fallback for that one prompt only: any OTHER dialog covering
    // the checkout must still fail this test.
    await page.addLocatorHandler(
      page.getByTestId('level-up-modal'),
      async () => {
        await page.getByTestId('level-up-close-btn').click();
      },
    );
    await useRealSession(page, user);
    // The init script sets the session cookies during the first load, after
    // that request was sent; load once so the wallet SSR sees the session.
    await navigateTo(page, '/en');
    await navigateTo(page, '/en/wallet');

    const buy = page.locator('[data-testid^="buy-gems-btn-"]').first();
    await expect(buy).toBeVisible();
    await buy.click();

    const panel = page.getByTestId('checkout-consent-panel');
    await expect(panel).toBeVisible();
    await expect(page.getByTestId('checkout-total')).toContainText('USD');
    await expect(page.getByTestId('checkout-tax-line')).toContainText(
      'taxes are included',
    );
    await expect(
      page.getByTestId('checkout-virtual-currency-notice'),
    ).toContainText('no real-world monetary value');

    const waiver = page.getByRole('checkbox', { name: WAIVER });
    await expect(waiver).not.toBeChecked();

    // Confirming without the waiver is refused with an inline message.
    await page.getByTestId('checkout-confirm').click();
    await expect(panel.getByRole('alert')).toContainText('tick this box');
    await expect(page).toHaveURL(/\/wallet/);

    // Keyboard accessible: Space ticks the native checkbox.
    await waiver.focus();
    await page.keyboard.press('Space');
    await expect(waiver).toBeChecked();
  });

  test('backend rejects a gem order without the consents', async ({
    request,
  }) => {
    const user = await createRealUser(request, 'ckapi');
    await declareAdult(request, user.accessToken);
    const res = await request.post(`${beUrl()}/payments/gems/orders`, {
      headers: {
        ...JSON_HEADERS,
        authorization: `Bearer ${user.accessToken}`,
      },
      data: { packageId: '665f1a000000000000000001' },
    });
    expect(res.status()).toBe(400);
  });

  test('ARC payment requests require the risk acknowledgement first', async ({
    request,
  }) => {
    const user = await createRealUser(request, 'arcack');
    await declareAdult(request, user.accessToken);
    const auth = {
      ...JSON_HEADERS,
      authorization: `Bearer ${user.accessToken}`,
    };

    const before = await request.get(`${beUrl()}/payments/arc-risk-ack`, {
      headers: auth,
    });
    expect((await before.json()).acknowledged).toBe(false);

    const create = await request.post(`${beUrl()}/solana/pay/create`, {
      headers: auth,
      data: {
        amount: 10,
        tokenAddress: 'MINT',
        purpose: 'gems',
        subjectId: 'pkg-1',
        acceptImmediateDelivery: true,
        acknowledgeVirtualCurrency: true,
      },
    });
    expect(create.status()).toBe(403);
    const body = (await create.json()) as { details?: { code?: string } };
    expect(body.details?.code).toBe('ARC_RISK_ACK_REQUIRED');

    const partial = await request.post(`${beUrl()}/payments/arc-risk-ack`, {
      headers: auth,
      data: { acceptRisk: true, notInvestmentAdvice: true },
    });
    expect(partial.status()).toBe(400);

    const ack = await request.post(`${beUrl()}/payments/arc-risk-ack`, {
      headers: auth,
      data: { acceptRisk: true, notInvestmentAdvice: true, confirmAdult: true },
    });
    expect(ack.ok()).toBe(true);
    expect((await ack.json()).acknowledged).toBe(true);
  });

  test('purchases are refused until the buyer declares their age', async ({
    request,
  }) => {
    const accessToken = await createUndeclaredUser(request);
    const res = await request.post(`${beUrl()}/payments/gems/orders`, {
      headers: {
        ...JSON_HEADERS,
        authorization: `Bearer ${accessToken}`,
      },
      data: {
        packageId: '665f1a000000000000000001',
        acceptImmediateDelivery: true,
        acknowledgeVirtualCurrency: true,
      },
    });
    expect(res.status()).toBe(403);
    const body = (await res.json()) as {
      message?: string;
      details?: { band?: string };
    };
    expect(body.message).toBe('age_restricted');
    expect(body.details?.band).toBe('undeclared');
  });
});
