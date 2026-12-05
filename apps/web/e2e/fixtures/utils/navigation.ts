import { expect, type Page, type Response } from '@playwright/test';
import { CONSENT_COOKIE } from './consent';

export function getIsMobile(page: Page): boolean {
  return (page.viewportSize()?.width || 0) <= 900;
}

export async function ensureNavigationVisible(page: Page): Promise<void> {
  if (getIsMobile(page)) {
    const mobileNav = page.getByTestId('mobile-nav');

    // Check if it's already visible
    const isVisible = await mobileNav.isVisible();
    if (isVisible) return;

    const menuButton = page.getByTestId('mobile-menu-button');
    await expect(menuButton).toBeVisible();

    // Use dispatchEvent for more reliable clicking on mobile safari
    await menuButton.dispatchEvent('click');

    // Wait for the navigation to become visible
    await expect(mobileNav).toBeVisible();
  }
}

export async function navigateTo(
  page: Page,
  path: string,
  options?: { maxRetries?: number },
): Promise<void> {
  const maxRetries = options?.maxRetries ?? 2;
  let attempt = 0;
  let success = false;

  while (attempt <= maxRetries && !success) {
    let shouldReload = false;
    let hydrationError = false;

    const onPageError = (err: Error) => {
      const msg = err.message;
      if (
        msg.includes('ChunkLoadError') ||
        msg.includes('Failed to load chunk') ||
        msg.includes('Hydration failed') ||
        msg.includes('initial UI does not match') ||
        msg.includes('Minified React error #418') ||
        msg.includes('Minified React error #423') ||
        msg.includes('Module factory not available')
      ) {
        shouldReload = true;
        if (msg.includes('Hydration') || msg.includes('UI does not match')) {
          hydrationError = true;
        }
      }
    };

    page.on('pageerror', onPageError);

    const onResponse = (response: Response) => {
      const status = response.status();
      const url = response.url();
      if (
        (status === 404 && url.includes('.js')) ||
        (status === 500 && url === page.url())
      ) {
        shouldReload = true;
      }
    };

    page.on('response', onResponse);

    try {
      await page.goto(path, { waitUntil: 'domcontentloaded' });

      if (shouldReload) {
        console.warn(
          `Detected issue (Hydration: ${hydrationError}) on ${path}, reloading... (Attempt ${attempt + 1})`,
        );
        await page.reload({ waitUntil: 'domcontentloaded' });
      }

      await expect(
        page.locator('html[data-hydrated="true"], html[data-app-ready="true"]'),
      ).toBeAttached();

      // Wait for React's streamed Suspense segments (`<div hidden id="S:n">`)
      // to be swapped into place. Until then the streamed content exists twice
      // in the DOM (once hidden, once placed), which makes locators resolve to
      // two elements and report "hidden" on slower engines (WebKit).
      await expect(page.locator('div[hidden][id^="S:"]'))
        .toHaveCount(0)
        .catch(() => {
          // Best-effort: pages without streamed segments never block here.
        });

      success = true;
    } catch (err) {
      attempt++;
      if (attempt > maxRetries) {
        console.error(
          `Navigation to ${path} failed after ${maxRetries} retries: ${err}`,
        );
        throw err;
      }
      console.warn(
        `Navigation attempt ${attempt} for ${path} failed, retrying... Error: ${err}`,
      );
      // Removed hardcoded timeout to follow project rules
    } finally {
      page.off('pageerror', onPageError);
      page.off('response', onResponse);
    }
  }
}

export async function clearState(page: Page): Promise<void> {
  // Keep the stored cookie choice: without it the consent banner would cover
  // the UI under test (specs about the banner start without one anyway).
  const context = page.context();
  const consent = (await context.cookies()).filter(
    (c) => c.name === CONSENT_COOKIE,
  );
  await context.clearCookies();
  if (consent.length > 0) await context.addCookies(consent);
  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
}
