import { expect, type Page } from '@playwright/test';
import {
  test,
  navigateTo,
  mockSession,
  handleRoute,
} from './fixtures/test-utils';

const NONE = {
  account: true,
  chat_public: false,
  chat_friends: true,
  public_profile: false,
  public_activity: false,
  purchases: false,
  crypto: false,
  prize_tournaments: false,
  marketing: false,
};

function status(band: string, declared: boolean) {
  return {
    mode: 'adults_only',
    declared,
    band,
    minimumAge: 18,
    capabilities:
      band === 'adult'
        ? Object.fromEntries(Object.keys(NONE).map((k) => [k, true]))
        : band === 'under_minimum'
          ? Object.fromEntries(Object.keys(NONE).map((k) => [k, false]))
          : NONE,
    chatScope: band === 'adult' ? 'all' : 'friends',
  };
}

async function fillRegisterForm(page: Page, id: string): Promise<void> {
  await page.getByTestId('auth-tab-register').click({ force: true });
  await expect(page.locator('form')).toHaveAttribute('data-mode', 'register');
  await page.getByTestId('auth-email-input').fill(`age_${id}@example.com`);
  await page.getByTestId('auth-password-input').fill('Password123!');
  await page.getByTestId('auth-username-input').fill(`age${id}`);
  await page.getByTestId('auth-username-input').blur();
  await page.getByTestId('auth-age-terms-checkbox').click();
}

test.describe('Age gate: registration', () => {
  test.beforeEach(async ({ page }) => {
    await navigateTo(page, '/auth');
  });

  test('fields start empty and sign-up needs a birth month and year', async ({
    page,
  }) => {
    await fillRegisterForm(page, Date.now().toString(36));
    await expect(page.getByTestId('auth-age-month')).toHaveValue('');
    await expect(page.getByTestId('auth-age-year')).toHaveValue('');
    const submit = page.getByTestId('auth-submit-button');
    await expect(submit).toHaveAttribute('aria-disabled', 'true');

    await page.getByTestId('auth-age-month').selectOption('3');
    await page.getByTestId('auth-age-year').selectOption('1990');
    await expect(submit).not.toHaveAttribute('aria-disabled', 'true');

    const req = page.waitForRequest(
      (r) => r.url().includes('/auth/register') && r.method() === 'POST',
    );
    await submit.click({ force: true });
    const body = JSON.parse((await req).postData() || '{}');
    expect(body.birthYear).toBe(1990);
    expect(body.birthMonth).toBe(3);
  });

  test('under the minimum age: no request is sent and the form locks', async ({
    page,
  }) => {
    let registerCalls = 0;
    page.on('request', (r) => {
      if (r.url().includes('/auth/register') && r.method() === 'POST') {
        registerCalls += 1;
      }
    });
    await fillRegisterForm(page, Date.now().toString(36));
    const year = String(new Date().getUTCFullYear() - 10);
    await page.getByTestId('auth-age-month').selectOption('1');
    await page.getByTestId('auth-age-year').selectOption(year);
    await expect(page.getByTestId('auth-age-error')).toHaveCount(0);
    await page.getByTestId('auth-submit-button').click({ force: true });

    await expect(page.getByTestId('auth-age-error')).toBeVisible();
    await expect(page.getByTestId('auth-age-month')).toBeDisabled();
    expect(registerCalls).toBe(0);

    // No retry on reload: the lock is remembered on this device.
    await page.reload();
    await page.getByTestId('auth-tab-register').click({ force: true });
    await expect(page.getByTestId('auth-age-error')).toBeVisible();
  });
});

test.describe('Age gate: one-time sign-in prompt', () => {
  test('undeclared accounts must answer before using the app', async ({
    page,
  }) => {
    await mockSession(page);
    await page.route('**/age/status', (route) =>
      handleRoute(route, status('undeclared', false)),
    );
    await page.route('**/age/declaration', (route) =>
      handleRoute(route, status('adult', true)),
    );
    await page.setViewportSize({ width: 375, height: 740 });
    await navigateTo(page, '/games');

    const modal = page.getByTestId('age-prompt-modal');
    await expect(modal).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(modal).toBeVisible();

    // Focus starts on the first field, not on the dialog wrapper.
    await expect(page.getByTestId('age-prompt-month')).toBeFocused();
    const submit = page.getByTestId('age-prompt-submit');
    await expect(submit).toBeDisabled();
    await expect(page.getByTestId('age-prompt-hint')).toBeVisible();

    await page.getByTestId('age-prompt-month').selectOption('6');
    await page.getByTestId('age-prompt-year').selectOption('1985');
    await expect(submit).toBeEnabled();
    await expect(page.getByTestId('age-prompt-hint')).toHaveCount(0);
    const req = page.waitForRequest(
      (r) => r.url().includes('/age/declaration') && r.method() === 'POST',
    );
    await page.getByTestId('age-prompt-submit').click();
    expect(JSON.parse((await req).postData() || '{}')).toEqual({
      birthYear: 1985,
      birthMonth: 6,
    });
    await expect(modal).toBeHidden();
  });

  test('a save error keeps the prompt open with a message', async ({
    page,
  }) => {
    await mockSession(page);
    await page.route('**/age/status', (route) =>
      handleRoute(route, status('undeclared', false)),
    );
    await page.route('**/age/declaration', (route) =>
      handleRoute(route, { message: 'boom' }, 500),
    );
    await navigateTo(page, '/games');
    await page.getByTestId('age-prompt-month').selectOption('6');
    await page.getByTestId('age-prompt-year').selectOption('1985');
    await page.getByTestId('age-prompt-submit').click();
    await expect(page.getByTestId('age-prompt-error')).toBeVisible();
    await expect(page.getByTestId('age-prompt-modal')).toBeVisible();
  });

  test('locked accounts only see the sign-out option', async ({ page }) => {
    await mockSession(page);
    await page.route('**/age/status', (route) =>
      handleRoute(route, status('under_minimum', true)),
    );
    await navigateTo(page, '/games');
    await expect(page.getByTestId('age-prompt-locked')).toBeVisible();
    await expect(page.getByTestId('age-prompt-submit')).toHaveCount(0);
    await expect(page.getByTestId('age-prompt-sign-out')).toBeVisible();
  });

  test('declared adults never see the prompt', async ({ page }) => {
    await mockSession(page);
    await navigateTo(page, '/games');
    await expect(page.getByTestId('age-prompt-modal')).toHaveCount(0);
  });
});
