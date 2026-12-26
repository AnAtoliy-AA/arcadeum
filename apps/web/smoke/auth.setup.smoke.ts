import { expect, test as setup } from '@playwright/test';
import { readSmokeEnv } from './env';
import { AUTH_FILE, dismissLevelUp } from './helpers';

/**
 * Journey: sign in through the real sign-in form and keep the session for
 * the signed-in journeys.
 */
setup('sign in with the smoke account', async ({ page }) => {
  const env = readSmokeEnv();
  await page.goto('/en/auth');
  await expect(page.getByTestId('auth-form-panel')).toBeVisible();
  await page.getByTestId('auth-email-input').fill(env.email);
  await page.getByTestId('auth-password-input').fill(env.password);
  await page.getByTestId('auth-submit-button').click();
  // The auth page stays put and shows the active session once signed in.
  await expect(page.getByTestId('auth-active-session')).toBeVisible();
  await dismissLevelUp(page);
  await page.context().storageState({ path: AUTH_FILE });
});
