import { expect, test, type Page } from '@playwright/test';

/**
 * Phone layout gates (WCAG 1.4.10 Reflow, 2.5.5/2.5.8 target size, and the
 * product rule that primary controls are at least 44px on phones):
 *  - no horizontal scroll at 320px (and with text enlarged to 200%),
 *  - primary controls measure at least 44px in both directions on touch.
 * Tracked in docs/plans/perf-a11y-audit-2026-12.md ("Follow-up 2").
 */

const OVERFLOW_PAGES = [
  '/en',
  '/en/games',
  '/en/games/tic-tac-toe',
  '/en/games/chess',
  '/en/rooms',
  '/en/shop',
  '/en/activity',
  '/en/replays',
  '/en/auth',
  '/en/terms',
  '/en/privacy',
  '/en/leaderboards',
  '/en/help',
];

const MIN_TARGET = 44;

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const de = document.documentElement;
    return de.scrollWidth - de.clientWidth;
  });
}

async function widestOffenders(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const out: string[] = [];
    for (const el of Array.from(document.body.querySelectorAll('*'))) {
      const box = el.getBoundingClientRect();
      if (box.width > 0 && box.right > width + 1) {
        out.push(
          `${el.tagName}.${String(el.className).slice(0, 60)} right=${Math.round(box.right)}`,
        );
      }
    }
    return out.slice(0, 5);
  });
}

test.describe('320px reflow', () => {
  test.use({
    viewport: { width: 320, height: 640 },
    hasTouch: true,
    isMobile: true,
  });

  for (const path of OVERFLOW_PAGES) {
    test(`${path} has no horizontal scroll`, async ({ page }) => {
      await page.goto(path, { waitUntil: 'networkidle', timeout: 45_000 });
      const overflow = await horizontalOverflow(page);
      expect(
        overflow,
        `horizontal overflow ${overflow}px: ${(await widestOffenders(page)).join(' | ')}`,
      ).toBeLessThanOrEqual(0);
    });
  }

  for (const path of ['/en', '/en/games', '/en/rooms', '/en/auth']) {
    test(`${path} has no horizontal scroll with 200% text`, async ({
      page,
    }) => {
      await page.goto(path, { waitUntil: 'networkidle', timeout: 45_000 });
      await page.addStyleTag({
        content: 'html { font-size: 200% !important; }',
      });
      const overflow = await horizontalOverflow(page);
      expect(
        overflow,
        `horizontal overflow ${overflow}px: ${(await widestOffenders(page)).join(' | ')}`,
      ).toBeLessThanOrEqual(0);
    });
  }
});

/** Primary controls per page, by test id or role+name. */
const TAP_TARGETS: Array<{ path: string; selectors: string[] }> = [
  {
    path: '/en',
    selectors: [
      '[data-testid="mobile-menu-button"]',
      '[data-testid="header-live-pulse-badge"]',
      '[data-testid="game-play-button"]',
      '[data-testid="game-help-button"]',
      '[data-testid="live-quick-match"]',
      '.category-tabs-main button',
    ],
  },
  {
    path: '/en/games',
    selectors: [
      '[data-testid^="category-filter-"]',
      '[data-testid^="games-catalog-offline-"]',
    ],
  },
  {
    path: '/en/rooms',
    selectors: [
      '[data-testid="rooms-filter-game"]',
      '[data-testid="rooms-filter-status-dropdown"]',
      '[data-testid="rooms-filter-toggle-advanced"]',
      'input[type="text"], input[type="search"]',
    ],
  },
  {
    path: '/en/auth',
    selectors: [
      '[data-testid="auth-password-toggle"]',
      '[data-testid="auth-remember-me"]',
      '[data-testid="auth-magic-link-cta"]',
    ],
  },
  {
    path: '/en/games/tic-tac-toe',
    selectors: ['[data-testid^="landing-live-"]'],
  },
  { path: '/en/shop', selectors: ['[data-testid="shop-top-up"]'] },
  { path: '/en/leaderboards', selectors: ['[data-testid^="scope-"]'] },
];

test.describe('phone tap targets', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  for (const { path, selectors } of TAP_TARGETS) {
    test(`${path}: primary controls are at least ${MIN_TARGET}px`, async ({
      page,
    }) => {
      await page.goto(path, { waitUntil: 'networkidle', timeout: 45_000 });
      const small = await page.evaluate(
        ({ selectors, min }) => {
          const found: string[] = [];
          for (const sel of selectors) {
            for (const el of Array.from(document.querySelectorAll(sel))) {
              const box = el.getBoundingClientRect();
              if (box.width === 0 || box.height === 0) continue;
              if (box.width < min - 0.5 || box.height < min - 0.5) {
                found.push(
                  `${sel} ${Math.round(box.width)}x${Math.round(box.height)}`,
                );
              }
            }
          }
          return found;
        },
        { selectors, min: MIN_TARGET },
      );
      expect(small).toEqual([]);
    });
  }

  test('header logo link and mobile menu items are tappable', async ({
    page,
  }) => {
    await page.goto('/en', { waitUntil: 'networkidle', timeout: 45_000 });
    const logo = await page.getByTestId('logo-inner').boundingBox();
    expect(logo?.width ?? 0).toBeGreaterThanOrEqual(MIN_TARGET - 0.5);
    expect(logo?.height ?? 0).toBeGreaterThanOrEqual(MIN_TARGET - 0.5);

    await page.getByTestId('mobile-menu-button').click();
    await expect(page.getByTestId('mobile-nav')).toBeVisible();
    const items = page.locator(
      '[data-testid^="mobile-nav-"], [data-testid="mobile-login-button"]',
    );
    const count = await items.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const box = await items.nth(i).boundingBox();
      if (!box) continue;
      expect(box.height, `mobile menu item ${i}`).toBeGreaterThanOrEqual(
        MIN_TARGET - 0.5,
      );
    }
  });

  test('game details dialog controls are tappable', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'networkidle', timeout: 45_000 });
    await page.getByTestId('game-help-button').first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const controls = dialog.locator('button, a');
    const count = await controls.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const box = await controls.nth(i).boundingBox();
      if (!box) continue;
      expect(box.height, `dialog control ${i}`).toBeGreaterThanOrEqual(
        MIN_TARGET - 0.5,
      );
    }
  });
});
