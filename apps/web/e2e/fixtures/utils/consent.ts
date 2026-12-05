import type { BrowserContext } from '@playwright/test';

export const CONSENT_COOKIE = 'arcadeum_consent';
export const PRIVACY_SIGNALS_COOKIE = 'arcadeum_privacy_signals';

type Choices = { preferences: boolean; analytics: boolean; marketing: boolean };

/** Default e2e choice: preferences on, analytics and marketing off. */
export const E2E_DEFAULT_CHOICES: Choices = {
  preferences: true,
  analytics: false,
  marketing: false,
};

/**
 * A stored consent record as the app writes it, so specs that are not about
 * the cookie banner never see it cover the UI under test.
 */
export function consentCookie(baseURL: string, choices = E2E_DEFAULT_CHOICES) {
  return {
    name: CONSENT_COOKIE,
    value: encodeURIComponent(
      JSON.stringify({
        v: 1,
        ts: new Date().toISOString(),
        method: 'custom',
        choices,
        gpc: false,
      }),
    ),
    domain: new URL(baseURL).hostname,
    path: '/',
    expires: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 180,
    httpOnly: false,
    secure: false,
    sameSite: 'Lax' as const,
  };
}

/** Re-adds the default consent after a spec clears all cookies. */
export async function restoreConsentCookie(
  context: BrowserContext,
  baseURL: string,
): Promise<void> {
  await context.addCookies([consentCookie(baseURL)]);
}
