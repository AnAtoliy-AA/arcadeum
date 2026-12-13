import { expect } from '@playwright/test';
import {
  test,
  navigateTo,
  mockSession,
  handleRoute,
} from './fixtures/test-utils';

test.describe('Terms re-acceptance prompt', () => {
  test('asks a signed-in user to accept updated Terms and records it', async ({
    page,
  }) => {
    const posted: unknown[] = [];
    let accepted = false;
    await page.route('**/legal/terms-acceptance', async (route) => {
      if (route.request().method() === 'POST') {
        posted.push(route.request().postDataJSON());
        accepted = true;
        await handleRoute(route, {
          version: '9999-12-31',
          acceptedAt: new Date().toISOString(),
        });
        return;
      }
      await handleRoute(
        route,
        accepted
          ? { version: '9999-12-31', acceptedAt: new Date().toISOString() }
          : { version: '2020-01-01', acceptedAt: '2020-01-01T00:00:00Z' },
      );
    });
    await mockSession(page);
    await navigateTo(page, '/games');

    const prompt = page.getByTestId('terms-acceptance-prompt');
    await expect(prompt).toBeVisible();
    await expect(page.getByRole('dialog')).toBeVisible();

    const accept = page.getByTestId('terms-acceptance-accept');
    await expect(accept).toBeDisabled();
    await page.getByTestId('terms-acceptance-checkbox').check();
    await expect(accept).toBeEnabled();
    await accept.click();

    await expect(prompt).toBeHidden();
    expect(posted).toHaveLength(1);
    expect(posted[0]).toMatchObject({
      version: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      source: 'prompt',
    });
  });

  test('does not prompt guests', async ({ page }) => {
    await navigateTo(page, '/games');
    await expect(page.getByTestId('terms-acceptance-prompt')).toHaveCount(0);
  });
});

test.describe('Sign-up terms checkbox', () => {
  test('is a native checkbox that links to the localized legal pages', async ({
    page,
  }) => {
    await navigateTo(page, '/auth');
    await page.getByTestId('auth-tab-register').click({ force: true });
    const checkbox = page.getByTestId('auth-age-terms-checkbox');
    await expect(checkbox).toHaveAttribute('type', 'checkbox');
    await expect(checkbox).not.toBeChecked();
    await checkbox.check();
    await expect(checkbox).toBeChecked();
    const label = page.getByTestId('auth-age-terms-label');
    await expect(label.locator('a[href$="/terms"]')).toHaveCount(1);
    await expect(label.locator('a[href$="/privacy"]')).toHaveCount(1);
  });
});
