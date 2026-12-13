import { expect } from '@playwright/test';
import { test, navigateTo, mockSession } from './fixtures/test-utils';

// Data export, marketing preferences and the unsubscribe link. The BE is
// mocked; these tests pin the request shapes and the user-visible states.

const MARKETING_OFF = {
  emailMarketing: false,
  emailMarketingUpdatedAt: null,
  pushPromotions: false,
  pushPromotionsUpdatedAt: null,
};

test.describe('Privacy: export, marketing, unsubscribe', () => {
  test('requests a data export and saves a marketing opt-in', async ({
    page,
  }) => {
    await mockSession(page);
    await page.route('**/privacy/account-deletion', (route) =>
      route.fulfill({
        status: 200,
        json: {
          status: 'none',
          requestedAt: null,
          scheduledFor: null,
          graceDays: 14,
        },
      }),
    );
    let exportPosts = 0;
    await page.route('**/privacy/data-export', async (route) => {
      if (route.request().method() === 'POST') {
        exportPosts += 1;
        await route.fulfill({
          status: 202,
          json: {
            latest: {
              id: 'exp1',
              status: 'pending',
              requestedAt: new Date().toISOString(),
              completedAt: null,
              expiresAt: null,
              sizeBytes: null,
            },
            nextAllowedAt: new Date(Date.now() + 86_400_000).toISOString(),
            linkTtlHours: 48,
          },
        });
        return;
      }
      await route.fulfill({
        status: 200,
        json: { latest: null, nextAllowedAt: null, linkTtlHours: 48 },
      });
    });
    let marketingBody: unknown = null;
    await page.route('**/privacy/marketing', async (route) => {
      if (route.request().method() === 'PUT') {
        marketingBody = route.request().postDataJSON();
        await route.fulfill({
          status: 200,
          json: {
            ...MARKETING_OFF,
            emailMarketing: true,
            emailMarketingUpdatedAt: new Date().toISOString(),
          },
        });
        return;
      }
      await route.fulfill({ status: 200, json: MARKETING_OFF });
    });

    await navigateTo(page, '/settings');
    await expect(page.getByTestId('privacy-settings-section')).toBeVisible();

    await page.getByTestId('privacy-export-request').click();
    await expect(page.getByTestId('privacy-export-refresh')).toBeVisible();
    expect(exportPosts).toBe(1);

    const email = page
      .getByTestId('privacy-marketing')
      .getByRole('checkbox')
      .first();
    await expect(email).not.toBeChecked();
    // The box is controlled by the saved value (shown optimistically), so
    // click and assert instead of check(), which demands a synchronous flip.
    await email.click();
    await expect(email).toBeChecked();
    expect(marketingBody).toEqual({ emailMarketing: true });
  });

  test('unsubscribe link works without signing in', async ({ page }) => {
    let posted: unknown = null;
    await page.route('**/privacy/marketing/unsubscribe', async (route) => {
      posted = route.request().postDataJSON();
      await route.fulfill({ status: 204, body: '' });
    });
    await navigateTo(page, '/unsubscribe?token=abc.def');
    await expect(page.getByTestId('unsubscribe-done')).toBeVisible();
    expect(posted).toEqual({ token: 'abc.def' });
  });

  test('invalid unsubscribe link shows an error', async ({ page }) => {
    await page.route('**/privacy/marketing/unsubscribe', (route) =>
      route.fulfill({
        status: 400,
        json: { statusCode: 400, details: { code: 'INVALID_TOKEN' } },
      }),
    );
    await navigateTo(page, '/unsubscribe?token=bad');
    await expect(page.getByTestId('unsubscribe-invalid')).toBeVisible();
  });
});
