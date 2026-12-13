import { expect, type Page } from '@playwright/test';
import { test, navigateTo, mockSession } from './fixtures/test-utils';

// Self-service account deletion (GDPR / app stores). The BE is mocked: the
// FE only needs the request shapes and the documented error codes.

type Status = {
  status: 'none' | 'pending';
  requestedAt: string | null;
  scheduledFor: string | null;
  graceDays: number;
};

const NONE: Status = {
  status: 'none',
  requestedAt: null,
  scheduledFor: null,
  graceDays: 14,
};
const PENDING: Status = {
  status: 'pending',
  requestedAt: '2026-11-01T00:00:00.000Z',
  scheduledFor: '2026-11-15T00:00:00.000Z',
  graceDays: 14,
};

async function mockDeletionApi(
  page: Page,
  initial: Status,
  onPost?: (body: Record<string, unknown>) => {
    status: number;
    json: unknown;
  },
) {
  let current = initial;
  const calls = { post: 0, cancel: 0 };
  await page.route('**/privacy/account-deletion', async (route) => {
    const method = route.request().method();
    if (method === 'GET') {
      await route.fulfill({ status: 200, json: current });
      return;
    }
    if (method === 'POST') {
      calls.post += 1;
      const body = (route.request().postDataJSON() ?? {}) as Record<
        string,
        unknown
      >;
      const res = onPost?.(body) ?? { status: 200, json: PENDING };
      if (res.status === 200) current = res.json as Status;
      await route.fulfill(res);
      return;
    }
    if (method === 'DELETE') {
      calls.cancel += 1;
      current = NONE;
      await route.fulfill({ status: 200, json: NONE });
      return;
    }
    await route.continue();
  });
  return calls;
}

test.describe('Account deletion', () => {
  test('public deletion URL explains the process and asks to sign in', async ({
    page,
  }) => {
    await navigateTo(page, '/account/delete');
    await expect(page.getByTestId('account-deletion-signin')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('settings links to deletion, user confirms and can cancel', async ({
    page,
  }) => {
    await mockSession(page);
    const calls = await mockDeletionApi(page, NONE);

    await navigateTo(page, '/settings');
    const section = page.getByTestId('privacy-settings-section');
    await expect(section).toBeVisible();
    await page.getByTestId('privacy-deletion-open').click();
    await expect(page).toHaveURL(/\/account\/delete/);

    const submit = page.getByTestId('account-deletion-submit');
    await expect(submit).toBeDisabled();
    await page.getByTestId('account-deletion-confirm').fill('testuser');
    await page.getByTestId('account-deletion-password').fill('secret');
    await submit.click();

    await expect(page.getByTestId('account-deletion-pending')).toBeVisible();
    expect(calls.post).toBe(1);

    await page.getByTestId('account-deletion-cancel').click();
    await expect(page.getByTestId('account-deletion-form')).toBeVisible();
    expect(calls.cancel).toBe(1);
  });

  test('wrong password shows an accessible error', async ({ page }) => {
    await mockSession(page);
    await mockDeletionApi(page, NONE, () => ({
      status: 403,
      json: {
        statusCode: 403,
        message: 'Forbidden',
        details: { code: 'INVALID_PASSWORD' },
      },
    }));

    await navigateTo(page, '/account/delete');
    await page.getByTestId('account-deletion-confirm').fill('testuser');
    await page.getByTestId('account-deletion-password').fill('wrong');
    await page.getByTestId('account-deletion-submit').click();
    // Scope to the form: Next.js also renders a route announcer with role=alert.
    await expect(
      page.getByTestId('account-deletion-form').getByRole('alert'),
    ).toContainText(/password/i);
  });
});
