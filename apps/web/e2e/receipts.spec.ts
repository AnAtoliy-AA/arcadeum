import { expect, type Page } from '@playwright/test';
import { test, navigateTo, mockSession } from './fixtures/test-utils';

// Purchases and receipts. The BE is mocked: real purchases are never made.

const SHOTS = process.env.RECEIPTS_SHOTS_DIR;

const PAYPAL = {
  receiptNumber: 'R-20261101-AAAAAAAA',
  kind: 'gems_paypal',
  lines: [{ description: 'Gem pack (550 gems)', quantity: 1 }],
  amount: 499,
  currency: 'USD',
  amountUsdCents: null,
  taxIncluded: true,
  withdrawalWaiverAcceptedAt: '2026-11-01T10:00:00.000Z',
  virtualCurrencyNoticeAcceptedAt: '2026-11-01T10:00:00.000Z',
  termsAcceptedVersion: '2026-11-30',
  termsAcceptedAt: '2026-10-28T09:00:00.000Z',
  seller: {
    name: '[PLACEHOLDER: set LEGAL_ENTITY_NAME]',
    address: '[PLACEHOLDER: set LEGAL_ENTITY_ADDRESS]',
    registrationNumber: '[PLACEHOLDER: set LEGAL_ENTITY_REGISTRATION_NUMBER]',
    taxId: '[PLACEHOLDER: set LEGAL_ENTITY_TAX_ID]',
    contactEmail: '[PLACEHOLDER: set LEGAL_CONTACT_EMAIL]',
  },
  issuedAt: '2026-11-01T10:00:00.000Z',
  paymentMethod: 'paypal',
  status: 'paid',
  transactionSignature: null,
  explorerUrl: null,
};
const ARC = {
  ...PAYPAL,
  receiptNumber: 'R-20261102-BBBBBBBB',
  kind: 'shop_arc',
  lines: [{ description: 'Golden aura', quantity: 1 }],
  currency: 'ARC',
  amount: 1200,
  amountUsdCents: 350,
  paymentMethod: 'arc',
  transactionSignature: 'TestSignature1111',
  explorerUrl: 'https://solscan.io/tx/TestSignature1111?cluster=devnet',
};

async function mockReceipts(page: Page, items: unknown[]) {
  await page.route('**/payments/receipts/history**', (route) =>
    route.fulfill({
      status: 200,
      json: { items, total: items.length, page: 1, pageSize: 10 },
    }),
  );
  await page.route('**/payments/receipts/R-*', (route) => {
    const number = route.request().url().split('/').pop() ?? '';
    const found = [PAYPAL, ARC].find((r) => r.receiptNumber === number);
    return found
      ? route.fulfill({ status: 200, json: found })
      : route.fulfill({ status: 404, json: { message: 'Receipt not found' } });
  });
}

async function shot(page: Page, name: string) {
  if (SHOTS)
    await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
}

test.describe('Purchases and receipts', () => {
  test('lists purchases and opens a receipt with a prefilled help link', async ({
    page,
  }) => {
    await mockSession(page);
    await mockReceipts(page, [ARC, PAYPAL]);
    await navigateTo(page, '/account/receipts');

    const rows = page.getByTestId('receipt-row');
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toContainText('ARC');
    await expect(rows.nth(1)).toContainText('PayPal');
    await shot(page, 'list');

    await rows.nth(1).getByTestId('receipt-view').click();
    await expect(page).toHaveURL(/\/account\/receipts\/R-20261101-AAAAAAAA/);
    await expect(page.getByTestId('receipt-document')).toContainText(
      'Gem pack (550 gems)',
    );
    await shot(page, 'detail-paypal');

    await page.getByTestId('receipt-help-contact').click();
    await expect(page).toHaveURL(/\/contact\?.*R-20261101-AAAAAAAA/);
    await expect(page.getByTestId('contact-subject-input')).toHaveValue(
      /R-20261101-AAAAAAAA/,
    );
  });

  test('ARC receipt links the transaction to the explorer', async ({
    page,
  }) => {
    await mockSession(page);
    await mockReceipts(page, [ARC]);
    await navigateTo(page, '/account/receipts/R-20261102-BBBBBBBB');
    await expect(page.getByTestId('receipt-explorer-link')).toHaveAttribute(
      'href',
      /solscan\.io\/tx\/TestSignature1111\?cluster=devnet/,
    );
    await shot(page, 'detail-arc');
  });

  test('shows a friendly empty state', async ({ page }) => {
    await mockSession(page);
    await mockReceipts(page, []);
    await navigateTo(page, '/account/receipts');
    await expect(page.getByTestId('receipts-empty')).toBeVisible();
    await shot(page, 'empty');
  });

  test('unknown receipt shows not found', async ({ page }) => {
    await mockSession(page);
    await mockReceipts(page, []);
    await navigateTo(page, '/account/receipts/R-20261101-FFFFFFFF');
    await expect(page.getByTestId('receipt-not-found')).toBeVisible();
  });

  test('settings privacy section links to receipts', async ({ page }) => {
    await mockSession(page);
    await mockReceipts(page, []);
    await navigateTo(page, '/settings');
    await page.getByTestId('privacy-receipts-open').click();
    await expect(page).toHaveURL(/\/account\/receipts/);
  });
});
