import { expect } from '@playwright/test';
import {
  test,
  handleRoute,
  navigateTo,
  checkNoBackendErrors,
} from './fixtures/test-utils';

/**
 * Public DSA pages: the Art. 11/12 single point of contact and the Art. 16
 * "Report illegal content" form. No account is needed for either.
 */
test.describe('DSA contact and illegal content notices', () => {
  test.afterEach(() => {
    checkNoBackendErrors();
  });

  test('the contact page shows the contact point and links to the form', async ({
    page,
  }) => {
    await navigateTo(page, '/dsa');
    await expect(page.getByTestId('dsa-contact-page')).toBeVisible();
    await expect(page.getByTestId('dsa-contact-email')).toHaveAttribute(
      'href',
      /^mailto:/,
    );
    await page.getByTestId('dsa-report-link').click();
    await expect(page).toHaveURL(/\/report-content$/);
    await expect(page.getByTestId('notice-form')).toBeVisible();
  });

  test('an anonymous visitor can send a notice and check its status', async ({
    page,
  }) => {
    let body: Record<string, unknown> | null = null;
    await page.route('**/moderation/notices', async (route) => {
      body = route.request().postDataJSON() as Record<string, unknown>;
      await handleRoute(
        route,
        { reference: 'N-TEST2345', receivedAt: new Date().toISOString() },
        201,
      );
    });
    await page.route('**/moderation/notices/N-TEST2345', (route) =>
      handleRoute(route, {
        reference: 'N-TEST2345',
        status: 'open',
        outcome: 'pending',
        receivedAt: new Date().toISOString(),
        resolvedAt: null,
      }),
    );

    await navigateTo(page, '/report-content');
    const form = page.getByTestId('notice-form');

    // Missing fields are explained, nothing is sent.
    await page.getByTestId('notice-submit').click();
    await expect(page.getByTestId('notice-error')).toBeVisible();
    expect(body).toBeNull();

    await page
      .getByTestId('notice-location')
      .fill('https://arcadeum.games/en/rooms/abc');
    await form.getByTestId('notice-reason').click();
    await page.getByText('Other illegal content').click();
    await page
      .getByTestId('notice-explanation')
      .fill('The room name contains a threat against a named person.');
    await page.getByTestId('notice-name').fill('Jane Doe');
    await page.getByTestId('notice-email').fill('jane@example.com');
    await page.getByTestId('notice-good-faith').check();
    await page.getByTestId('notice-submit').click();

    await expect(page.getByTestId('notice-success')).toContainText(
      'N-TEST2345',
    );
    expect(body).toMatchObject({
      reason: 'illegal_content',
      goodFaith: true,
      email: 'jane@example.com',
    });

    await page.getByTestId('notice-status-form').getByRole('button').click();
    await expect(page.getByTestId('notice-status-result')).toContainText(
      'Under review',
    );
  });
});
