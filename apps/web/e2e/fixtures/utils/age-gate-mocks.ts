import type { Page } from '@playwright/test';
import { handleRoute } from './network';

const ALL_CAPABILITIES = {
  account: true,
  chat_public: true,
  chat_friends: true,
  public_profile: true,
  public_activity: true,
  purchases: true,
  crypto: true,
  prize_tournaments: true,
  marketing: true,
};

/**
 * Default age state for every spec: a declared adult account and a
 * confirmed adult guest, so the one-time age prompt and the guest chat
 * gate stay out of unrelated flows. `e2e/age-gate.spec.ts` overrides
 * these routes (later page.route handlers win).
 */
export async function mockAdultAgeStatus(page: Page): Promise<void> {
  await page.route('**/age/policy', async (route) => {
    await handleRoute(route, {
      mode: 'adults_only',
      minimumAge: 18,
      requireAtRegistration: false,
    });
  });
  await page.route('**/age/status', async (route) => {
    await handleRoute(route, {
      mode: 'adults_only',
      declared: true,
      band: 'adult',
      minimumAge: 18,
      capabilities: ALL_CAPABILITIES,
      chatScope: 'all',
    });
  });
  await page.route('**/age/guest', async (route) => {
    await handleRoute(route, {
      confirmed: true,
      band: 'adult',
      minimumAge: 18,
      capabilities: {
        ...ALL_CAPABILITIES,
        account: false,
        chat_friends: false,
        public_profile: false,
        public_activity: false,
        purchases: false,
        crypto: false,
        prize_tournaments: false,
        marketing: false,
      },
      chatScope: 'all',
    });
  });
}
