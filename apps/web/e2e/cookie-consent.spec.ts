import AxeBuilder from '@axe-core/playwright';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { navigateTo } from './fixtures/utils/navigation';
import { CONSENT_COOKIE } from './fixtures/utils/consent';

// These specs exercise the banner itself, so start without a stored choice.
test.use({ storageState: { cookies: [], origins: [] } });

const POSTHOG_HOST = /posthog\.com/;
// CI builds with a dummy PostHog key so the gating is observable end to end.
const POSTHOG_CONFIGURED =
  process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER === 'posthog' &&
  !!process.env.NEXT_PUBLIC_POSTHOG_KEY;

type StoredConsent = {
  v: number;
  ts: string;
  method: string;
  choices: { preferences: boolean; analytics: boolean; marketing: boolean };
  gpc: boolean;
};

async function storedConsent(
  context: BrowserContext,
): Promise<StoredConsent | null> {
  const cookie = (await context.cookies()).find(
    (c) => c.name === CONSENT_COOKIE,
  );
  return cookie
    ? (JSON.parse(decodeURIComponent(cookie.value)) as StoredConsent)
    : null;
}

async function posthogCookies(context: BrowserContext): Promise<string[]> {
  return (await context.cookies())
    .map((c) => c.name)
    .filter((name) => name.startsWith('ph_') || name.startsWith('__ph_'));
}

/** Never talk to the real PostHog cloud from tests; record any attempt. */
async function stubPostHog(page: Page): Promise<string[]> {
  const hits: string[] = [];
  await page.route(POSTHOG_HOST, async (route) => {
    hits.push(route.request().url());
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '{}',
    });
  });
  return hits;
}

test.describe('Cookie consent', () => {
  test('first visit shows the banner; Reject all stores the choice and sets no PostHog cookies', async ({
    page,
    context,
  }) => {
    const posthogHits = await stubPostHog(page);
    await navigateTo(page, '/');

    const banner = page.getByTestId('cookie-banner');
    await expect(banner).toBeVisible();
    await expect(
      page.getByRole('region', { name: /privacy choices/i }),
    ).toBeVisible();
    await expect(page.getByTestId('cookie-accept-all')).toBeVisible();
    await expect(page.getByTestId('cookie-customize')).toBeVisible();

    // Before any choice (opt-in default for an unknown region): no trackers.
    expect(await posthogCookies(context)).toEqual([]);

    await page.getByTestId('cookie-reject-all').click();
    await expect(banner).toBeHidden();

    const consent = await storedConsent(context);
    expect(consent?.method).toBe('reject_all');
    expect(consent?.v).toBe(1);
    expect(Number.isNaN(Date.parse(consent?.ts ?? ''))).toBe(false);
    expect(consent?.choices).toEqual({
      preferences: false,
      analytics: false,
      marketing: false,
    });

    await page.reload();
    await expect(page.getByTestId('app-footer')).toBeAttached();
    await expect(banner).toBeHidden();
    expect(await posthogCookies(context)).toEqual([]);
    expect(posthogHits).toEqual([]);
  });

  test('Accept all stores consent and enables analytics', async ({
    page,
    context,
  }) => {
    await stubPostHog(page);
    await navigateTo(page, '/');
    await page.getByTestId('cookie-accept-all').click();
    await expect(page.getByTestId('cookie-banner')).toBeHidden();

    const consent = await storedConsent(context);
    expect(consent?.method).toBe('accept_all');
    expect(consent?.choices.analytics).toBe(true);

    if (POSTHOG_CONFIGURED) {
      await expect
        .poll(() => posthogCookies(context), { timeout: 15000 })
        .not.toEqual([]);
    }
  });

  test('the choice can be changed later from the footer link', async ({
    page,
    context,
  }) => {
    await navigateTo(page, '/');
    await page.getByTestId('cookie-reject-all').click();

    const footerLink = page.getByTestId('footer-cookie-settings');
    // On narrow screens the footer's legal column is collapsed: expand it.
    if (!(await footerLink.isVisible())) {
      const legalToggle = page
        .getByTestId('app-footer')
        .getByRole('button', { name: /legal/i });
      await legalToggle.scrollIntoViewIfNeeded();
      await legalToggle.click();
    }
    await expect(footerLink).toBeVisible();
    await footerLink.scrollIntoViewIfNeeded();
    await footerLink.click();

    const dialog = page.getByRole('dialog', { name: /cookie settings/i });
    await expect(dialog).toBeVisible();
    const analytics = page.getByTestId('cookie-toggle-analytics');
    await expect(analytics).toHaveAttribute('aria-checked', 'false');
    await analytics.click();
    await expect(analytics).toHaveAttribute('aria-checked', 'true');
    await page.getByTestId('cookie-save').click();
    await expect(dialog).toBeHidden();

    const consent = await storedConsent(context);
    expect(consent?.method).toBe('custom');
    expect(consent?.choices).toEqual({
      preferences: false,
      analytics: true,
      marketing: false,
    });
  });

  test('the banner is keyboard operable and Escape closes the dialog', async ({
    page,
  }) => {
    await navigateTo(page, '/');
    const customize = page.getByTestId('cookie-customize');
    await customize.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    // No decision was made, so the banner stays and focus returns to it.
    await expect(page.getByTestId('cookie-banner')).toBeVisible();
    await expect(customize).toBeFocused();
  });

  test('banner and dialog have no serious axe violations', async ({ page }) => {
    await navigateTo(page, '/');
    await expect(page.getByTestId('cookie-banner')).toBeVisible();
    const scan = async (selector: string) => {
      const results = await new AxeBuilder({ page })
        .include(selector)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      return results.violations
        .filter((v) => v.impact === 'critical' || v.impact === 'serious')
        .map(
          (v) =>
            `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
        );
    };
    expect(await scan('[data-testid="cookie-banner"]')).toEqual([]);
    await page.getByTestId('cookie-customize').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await scan('[data-testid="cookie-settings-dialog"]')).toEqual([]);
  });

  test('the cookie policy lists the inventory and reopens the settings', async ({
    page,
  }) => {
    await navigateTo(page, '/en/cookies');
    await expect(page.getByTestId('cookie-inventory')).toBeVisible({
      timeout: 20000,
    });
    await expect(page.getByTestId('cookie-row-consent')).toContainText(
      'arcadeum_consent',
    );
    await expect(page.getByTestId('cookie-row-posthogCookie')).toBeAttached();
    await expect(page.getByTestId('cookie-empty-marketing')).toBeVisible();
    await page.getByTestId('cookie-settings-open').click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('is never shown on stream broadcast routes', async ({ page }) => {
    await page.goto('/en/stream/idle', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('load');
    await expect(page.getByTestId('cookie-banner')).toHaveCount(0);
  });

  test('fits a phone screen without horizontal scroll', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await navigateTo(page, '/');
    const banner = page.getByTestId('cookie-banner');
    await expect(banner).toBeVisible();
    const box = await banner.boundingBox();
    expect(box?.width ?? 0).toBeLessThanOrEqual(360);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });
});

test.describe('Global Privacy Control', () => {
  test.use({
    extraHTTPHeaders: { 'Sec-GPC': '1', 'x-vercel-ip-country': 'US' },
  });

  test('a Sec-GPC header is honored as an opt-out', async ({
    page,
    context,
  }) => {
    await stubPostHog(page);
    await navigateTo(page, '/');

    await expect(page.getByTestId('cookie-banner-gpc')).toBeVisible();
    await page.getByTestId('cookie-customize').click();
    // US is an opt-out region, but GPC turns analytics off by default and
    // locks marketing (sale / sharing) off entirely.
    await expect(page.getByTestId('cookie-toggle-analytics')).toHaveAttribute(
      'aria-checked',
      'false',
    );
    const marketing = page.getByTestId('cookie-toggle-marketing');
    await expect(marketing).toBeDisabled();
    await expect(marketing).toHaveAttribute('aria-checked', 'false');

    await page.getByTestId('cookie-dialog-accept-all').click();
    const consent = await storedConsent(context);
    expect(consent?.gpc).toBe(true);
    expect(consent?.choices.marketing).toBe(false);
  });

  test('without GPC, a US visitor gets analytics until objecting', async ({
    browser,
    baseURL,
  }) => {
    const ctx = await browser.newContext({
      baseURL,
      storageState: { cookies: [], origins: [] },
      extraHTTPHeaders: { 'x-vercel-ip-country': 'US' },
    });
    const usPage = await ctx.newPage();
    await navigateTo(usPage, '/');
    await expect(usPage.getByTestId('cookie-banner')).toBeVisible();
    await expect(usPage.getByTestId('cookie-banner-gpc')).toHaveCount(0);
    await usPage.getByTestId('cookie-customize').click();
    await expect(usPage.getByTestId('cookie-toggle-analytics')).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await ctx.close();
  });
});
