import { expect, test } from '@playwright/test';

const CONSENT_COOKIE = 'arcadeum_consent';

test('cookie banner appears, Reject all stores the choice and hides it', async ({
  page,
  context,
}) => {
  await page.goto('/en');
  const banner = page.getByTestId('cookie-banner');
  await expect(banner).toBeVisible();
  await page.getByTestId('cookie-reject-all').click();
  await expect(banner).toBeHidden();

  const cookie = (await context.cookies()).find(
    (c) => c.name === CONSENT_COOKIE,
  );
  expect(cookie, 'consent cookie stored').toBeDefined();
  const stored = JSON.parse(decodeURIComponent(cookie?.value ?? '{}')) as {
    choices?: { analytics?: boolean };
  };
  expect(stored.choices?.analytics).toBe(false);

  await page.reload();
  await expect(page.getByTestId('app-footer')).toBeAttached();
  await expect(banner).toBeHidden();
});
