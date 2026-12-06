import { expect } from '@playwright/test';
import { test } from './fixtures/test-utils';
import { navigateTo } from './fixtures/test-utils';
import { routes } from '../src/shared/config/routes';

test.describe('Footer Links', () => {
  // Footer tests are sensitive to slow page loads across parallel browsers.
  test.describe.configure({ mode: 'serial' });

  // Navigate and scroll to footer, waiting for it to render
  async function scrollToFooter(page: import('@playwright/test').Page) {
    await navigateTo(page, '/');
    await page.waitForLoadState('domcontentloaded');
    // Ensure the footer is attached to the DOM
    const footer = page.locator('footer').first();
    await footer.waitFor({ state: 'attached' });

    // Scroll to the bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    // Verify visibility using standard assertion
    await expect(footer).toBeVisible();
  }

  test('should show copyright information', async ({ page }) => {
    await scrollToFooter(page);
    await expect(page.locator('footer').first()).toContainText(
      /©|2026|Arcadeum/,
      {},
    );
  });

  test('should show app version', async ({ page }) => {
    await scrollToFooter(page);
    await expect(page.locator('footer').first()).toContainText(
      /\d+\.\d+\.\d+/,
      {},
    );
  });

  test('should show legal links in footer and not in header', async ({
    page,
  }) => {
    await scrollToFooter(page);

    const footer = page.locator('footer').first();
    // On mobile, footer sections are collapsible - expand Legal section if needed
    const privacyLink = footer.locator(`a[href="${routes.privacy}"]`);
    // Retry: the toggle click can land before React hydrates.
    await expect(async () => {
      if (!(await privacyLink.isVisible())) {
        const legalToggle = footer
          .getByText('LEGAL')
          .or(footer.getByText('Legal'))
          .or(footer.getByText('legal'))
          .first();
        if (await legalToggle.isVisible().catch(() => false)) {
          await legalToggle.click({ force: true });
        }
      }
      await expect(privacyLink).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 20000 });
    await expect(footer.locator(`a[href="${routes.terms}"]`)).toBeVisible();
    await expect(footer.locator(`a[href="${routes.contact}"]`)).toBeVisible();
    for (const href of [
      routes.cookies,
      routes.refunds,
      routes.legalNotice,
      routes.accessibility,
      routes.licenses,
      routes.legal,
      routes.dsaContact,
      routes.reportContent,
    ]) {
      await expect(footer.locator(`a[href="${href}"]`)).toBeVisible();
    }

    // Check header does not contain legal links (desktop)
    const header = page.locator('header');
    await expect(
      header.getByRole('link', { name: /privacy/i }),
    ).not.toBeVisible();
    await expect(
      header.getByRole('link', { name: /terms/i }),
    ).not.toBeVisible();
  });

  test('should show social or support links', async ({ page }) => {
    await scrollToFooter(page);

    const footer = page.locator('footer').first();
    // On mobile, footer sections may be collapsed - expand "Follow Us" if needed
    const socialLinks = footer.locator('[data-testid^="footer-social-"]');
    if (
      !(await socialLinks
        .first()
        .isVisible({})
        .catch(() => false))
    ) {
      const followToggle = footer.getByText(/follow us/i).first();
      if (await followToggle.isVisible({}).catch(() => false)) {
        await followToggle.click({ force: true });
      }
    }

    await expect(socialLinks.first()).toBeVisible({});
  });

  test('should display support link in footer resources section', async ({
    page,
  }) => {
    await scrollToFooter(page);
    const footer = page.locator('footer').first();
    const supportLink = footer.locator(`a[href="${routes.support}"]`);
    if (!(await supportLink.isVisible())) {
      const resourcesToggle = footer
        .getByRole('button', { name: /resources/i })
        .or(footer.getByText(/resources/i))
        .first();
      await resourcesToggle
        .evaluate((el) => el.scrollIntoView({ block: 'center' }))
        .catch(() => {});
      if (await resourcesToggle.isVisible().catch(() => false)) {
        await resourcesToggle.click({ force: true });
      }
    }
    await expect(supportLink).toBeVisible();
  });
});
