import { expect } from '@playwright/test';
import { test } from './fixtures/test-utils';
import { navigateTo } from './fixtures/test-utils';

test.describe('Legal and Contact Smoke Tests', () => {
  test('should load Terms of Service', async ({ page }) => {
    await navigateTo(page, '/terms');
    await expect(
      page.locator('h1, h2, [class*="Title"]').first(),
    ).toBeVisible();
    await expect(page.locator('body')).toContainText(/terms|условия|términos/i);
  });

  test('should load Privacy Policy', async ({ page }) => {
    await navigateTo(page, '/privacy');
    await expect(
      page.locator('h1, h2, [class*="Title"]').first(),
    ).toBeVisible();
    await expect(page.locator('body')).toContainText(
      /privacy|конфиденциальность|privacidad/i,
    );
  });

  test('should load Contact page', async ({ page }) => {
    await navigateTo(page, '/contact');
    await expect(
      page.locator('h1, h2, [class*="Title"]').first(),
    ).toBeVisible();
    await expect(page.locator('body')).toContainText(
      /contact|контакт|contacto/i,
    );
  });
});

test.describe('Terms of Service document', () => {
  test('shows version, last updated date and a working table of contents', async ({
    page,
  }) => {
    await navigateTo(page, '/terms');
    const wrapper = page.getByTestId('terms-page-wrapper');
    await expect(wrapper).toBeVisible();
    await expect(page.getByTestId('legal-doc-version')).toContainText(
      /\d{4}-\d{2}-\d{2}/,
    );
    await expect(page.getByTestId('legal-doc-updated')).toBeVisible();

    // Key sections required by the legal review exist.
    for (const id of [
      'virtualItems',
      'tournaments',
      'crypto',
      'termination',
      'liability',
      'law',
      'changes',
    ]) {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }

    await page.locator('nav a[href="#crypto"]').first().click();
    await expect(page).toHaveURL(/#crypto$/);
    await expect(page.locator('section#crypto h2')).toBeInViewport();
  });

  test('never renders raw template placeholders', async ({ page }) => {
    await navigateTo(page, '/terms');
    await expect(page.getByTestId('terms-page-wrapper')).toBeVisible();
    await expect(page.locator('body')).not.toContainText('{{');
  });
});
