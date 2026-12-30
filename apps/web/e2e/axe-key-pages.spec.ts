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

/**
 * Wait for finite CSS transitions and animations (theme colour fades, entrance
 * animations) so axe does not sample half-blended colours.
 */
async function settle(page: Page, scrollThrough: boolean) {
  await page.evaluate(async (scroll) => {
    const work = async () => {
      // Catalog cards use content-visibility:auto; scroll through so they
      // render before axe computes their colours.
      for (
        let y = 0, n = 0;
        scroll && y < document.body.scrollHeight && n < 30;
        y += 600, n++
      ) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 30));
      }
      window.scrollTo(0, 0);
      const running = document
        .getAnimations()
        .filter(
          (a) =>
            a.playState === 'running' &&
            a.effect?.getComputedTiming().iterations !== Infinity,
        );
      await Promise.all(running.map((a) => a.finished.catch(() => undefined)));
    };
    await Promise.race([work(), new Promise((r) => setTimeout(r, 4000))]);
  }, scrollThrough);
}

async function scan(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle', timeout: 45_000 });
  await settle(page, path === '/en/games');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      targets: v.nodes
        .slice(0, 12)
        .map(
          (n) =>
            `${n.target.join(' ')} :: ${n.html.slice(0, 60)} :: ${(n.any[0]?.message ?? '').slice(0, 160)}`,
        ),
    }));
}

test.describe('axe: key pages have no serious or critical violations', () => {
  for (const theme of THEMES) {
    for (const path of PUBLIC_PAGES) {
      test(`${path} (${theme})`, async ({ page }) => {
        await setTheme(page, theme);
        expect(await scan(page, path)).toEqual([]);
      });
    }

    for (const path of SESSION_PAGES) {
      test(`${path} signed in (${theme})`, async ({ page }) => {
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
        await setTheme(page, theme);
        expect(await scan(page, path)).toEqual([]);
      });
    }
  }
});
