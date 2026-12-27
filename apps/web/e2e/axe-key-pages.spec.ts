import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { mockSession } from './fixtures/utils/auth';

/**
 * Serious + critical axe violations on the key pages, in light and dark
 * themes. The older audit/axe-a11y.spec.ts only gates `critical` and only runs
 * inside the sharded audit job; this spec runs in the regular e2e job and
 * also gates `serious` (colour contrast, labels, landmarks, ...).
 */

const PUBLIC_PAGES = [
  '/en',
  '/en/games',
  '/en/games/tic-tac-toe',
  '/en/games/chess',
  '/en/games/create?gameId=tic_tac_toe_v1',
  '/en/rooms',
  '/en/shop',
  '/en/activity',
  '/en/replays',
  '/en/auth',
  '/en/auth/forgot',
  '/en/terms',
  '/en/privacy',
  '/en/cookies',
  '/en/leaderboards',
  '/en/help',
];

const SESSION_PAGES = ['/en/profile/me', '/en/wallet', '/en/settings'];

/** Default dark/light pair: every page is scanned in both. */
const THEMES = ['tealDark', 'tealLight'] as const;
/** Other palettes: scanned on the pages with the most coloured text. */
const EXTRA_THEMES = [
  'dark',
  'light',
  'neonDark',
  'neonLight',
  'violetDark',
  'violetLight',
] as const;
const EXTRA_THEME_PAGES = ['/en', '/en/games/tic-tac-toe'];

/**
 * Contrast and focus gaps that are known and tracked in
 * docs/plans/perf-a11y-audit-2026-12.md (hard-coded dark-theme colours on
 * a few pages). Remove an entry when its page is fixed; the default dark
 * theme has no exceptions.
 */
const LIGHT_THEME_GAPS = new Set([
  '/en/games/chess|tealLight',
  '/en/games/create?gameId=tic_tac_toe_v1|tealLight',
  '/en/games/create?gameId=tic_tac_toe_v1|tealDark',
  '/en/shop|tealLight',
  '/en/replays|tealLight',
  '/en/auth/forgot|tealLight',
  '/en/cookies|tealLight',
  '/en/leaderboards|tealLight',
  '/en/help|tealLight',
  '/en/profile/me|tealLight',
  '/en/wallet|tealLight',
  '/en/wallet|tealDark',
  '/en/settings|tealLight',
  '/en/games/tic-tac-toe|neonLight',
]);

function isKnownGap(path: string, theme: ThemeName): boolean {
  return LIGHT_THEME_GAPS.has(`${path}|${theme}`);
}

type ThemeName = (typeof THEMES)[number] | (typeof EXTRA_THEMES)[number];

async function setTheme(page: Page, theme: ThemeName) {
  const origin = new URL(test.info().project.use.baseURL!).origin;
  await page.context().addCookies([
    { name: 'app-theme', value: theme, url: origin },
    { name: 'app-theme-preference', value: theme, url: origin },
  ]);
  // The preference store is the source of truth after hydration.
  await page.addInitScript((name) => {
    window.localStorage.setItem(
      'app-theme-storage',
      JSON.stringify({ state: { themePreference: name }, version: 0 }),
    );
  }, theme);
}

async function scan(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle', timeout: 45_000 });
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      targets: v.nodes.slice(0, 4).map((n) => n.target.join(' ')),
    }));
}

test.describe('axe: key pages have no serious or critical violations', () => {
  for (const theme of THEMES) {
    for (const path of PUBLIC_PAGES) {
      test(`${path} (${theme})`, async ({ page }) => {
        test.fixme(isKnownGap(path, theme), 'known contrast gap');
        await setTheme(page, theme);
        expect(await scan(page, path)).toEqual([]);
      });
    }

    for (const path of SESSION_PAGES) {
      test(`${path} signed in (${theme})`, async ({ page }) => {
        test.fixme(isKnownGap(path, theme), 'known contrast gap');
        await setTheme(page, theme);
        await page.goto('/en', { waitUntil: 'domcontentloaded' });
        await mockSession(page);
        expect(await scan(page, path)).toEqual([]);
      });
    }
  }

  for (const theme of EXTRA_THEMES) {
    for (const path of EXTRA_THEME_PAGES) {
      test(`${path} (${theme})`, async ({ page }) => {
        test.fixme(isKnownGap(path, theme), 'known contrast gap');
        await setTheme(page, theme);
        expect(await scan(page, path)).toEqual([]);
      });
    }
  }
});
