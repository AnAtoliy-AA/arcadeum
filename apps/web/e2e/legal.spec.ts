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

test.describe('Refund, legal notice and accessibility pages', () => {
  const pages = [
    {
      path: '/refunds',
      testId: 'refunds-page-wrapper',
      sections: ['withdrawal', 'howToWithdraw', 'crypto', 'howToRequest'],
    },
    {
      path: '/legal-notice',
      testId: 'legalNotice-page-wrapper',
      sections: ['operator', 'contact', 'disputes'],
    },
    {
      path: '/accessibility',
      testId: 'accessibility-page-wrapper',
      sections: ['status', 'limitations', 'feedback'],
    },
  ];

  for (const p of pages) {
    test(`${p.path} renders a versioned document`, async ({ page }) => {
      await navigateTo(page, p.path);
      await expect(page.getByTestId(p.testId)).toBeVisible();
      await expect(page.getByTestId('legal-doc-version')).toBeVisible();
      for (const id of p.sections) {
        await expect(page.locator(`section#${id}`)).toHaveCount(1);
      }
      await expect(page.locator('body')).not.toContainText('{{');
    });
  }

  test('legal notice marks missing company facts instead of inventing them', async ({
    page,
  }) => {
    await navigateTo(page, '/legal-notice');
    await expect(page.locator('section#operator')).toBeVisible();
    // Either a configured value or the explicit placeholder is shown.
    await expect(page.locator('section#operator li')).toHaveCount(7);
  });

  test('terms link to the refund policy', async ({ page }) => {
    await navigateTo(page, '/terms');
    const link = page.locator('section#refunds a[href$="/refunds"]');
    await expect(link).toHaveCount(1);
    await link.click();
    await expect(page.getByTestId('refunds-page-wrapper')).toBeVisible();
  });
});

test.describe('Privacy Policy document', () => {
  test('has the required sections, the cookie section and privacy choices', async ({
    page,
  }) => {
    await navigateTo(page, '/privacy');
    await expect(page.getByTestId('privacy-page-wrapper')).toBeVisible();
    for (const id of [
      'controller',
      'purposes',
      'recipients',
      'transfers',
      'retention',
      'rights',
      'cookies',
      'children',
      'california',
      'privacy-choices',
      'brazil',
      'contact',
    ]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    await expect(page.getByTestId('privacy-cookie-policy-link')).toBeVisible();
    await expect(
      page.locator('section#rights a[href$="/account/delete"]'),
    ).toHaveCount(1);
    await expect(page.locator('body')).not.toContainText('{{');
  });

  test('records a do-not-sell-or-share choice', async ({ page }) => {
    await navigateTo(page, '/privacy');
    const choices = page.getByTestId('privacy-choices');
    await choices.scrollIntoViewIfNeeded();
    await expect(choices).toBeVisible();
    // Opt-in regions (and GPC) start opted out, so the button is hidden.
    const optOut = page.getByTestId('privacy-choices-optout');
    if ((await optOut.count()) > 0) {
      await optOut.click();
      await expect(optOut).toHaveCount(0);
    }
    await expect(choices).toContainText(/opted out/i);
  });
});

test.describe('Legal hub and licences', () => {
  test('lists every legal document with version and date', async ({ page }) => {
    await navigateTo(page, '/legal');
    await expect(page.getByTestId('legal-hub')).toBeVisible();
    for (const key of [
      'terms',
      'privacy',
      'cookies',
      'refunds',
      'legalNotice',
      'accessibility',
      'licenses',
      'dsaContact',
      'reportContent',
    ]) {
      await expect(page.getByTestId(`legal-hub-${key}`)).toBeVisible();
    }
    await expect(page.getByTestId('legal-hub-terms')).toContainText(
      /\d{4}-\d{2}-\d{2}/,
    );
    await page.getByTestId('legal-hub-accessibility').click();
    await expect(page.getByTestId('accessibility-page-wrapper')).toBeVisible();
  });

  test('licences page lists open-source packages', async ({ page }) => {
    await navigateTo(page, '/licenses');
    const wrapper = page.getByTestId('licenses-page-wrapper');
    await expect(wrapper).toBeVisible();
    await expect(wrapper.locator('tbody tr').first()).toBeVisible();
    await expect(wrapper).toContainText('MIT');
  });
});
