import { defineConfig, devices } from '@playwright/test';
import { consentCookie } from './e2e/fixtures/utils/consent';
import { readSmokeEnv } from './smoke/env';

/**
 * Staging smoke suite. Runs against an already deployed web + API pair
 * (SMOKE_BASE_URL / SMOKE_API_URL), never starts local servers.
 * See docs/TESTING_AND_MONITORING.md.
 */
const env = readSmokeEnv();
const AUTH_FILE = 'smoke/.auth/user.json';

export default defineConfig({
  testDir: './smoke',
  testMatch: /.*\.smoke\.ts$/,
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  // One retry absorbs a cold-start hiccup; a real regression fails twice.
  retries: process.env.CI ? 1 : 0,
  timeout: 90_000,
  // Whole suite budget: keep the run well under ~5 minutes.
  globalTimeout: 8 * 60_000,
  expect: { timeout: 15_000 },
  reporter: [
    ['list'],
    ['./smoke/summary-reporter.ts'],
    ['html', { open: 'never', outputFolder: 'smoke-report' }],
  ],
  outputDir: 'smoke-results',
  use: {
    baseURL: env.baseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.smoke\.ts$/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: { cookies: [consentCookie(env.baseUrl)], origins: [] },
      },
    },
    {
      // Signed-in journeys reuse the session saved by `setup`. `replay` must
      // run after `game` (alphabetical), which records the replay it opens.
      name: 'signed-in',
      dependencies: ['setup'],
      testMatch: /(game|replay|solo-sync|rooms-activity)\.smoke\.ts$/,
      use: { ...devices['Desktop Chrome'], storageState: AUTH_FILE },
    },
    {
      // Signed-out journeys: cookie banner is exercised, so no stored choice.
      name: 'signed-out',
      testMatch: /(health|buy-signed-out|cookie)\.smoke\.ts$/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: { cookies: [], origins: [] },
      },
    },
  ],
});
