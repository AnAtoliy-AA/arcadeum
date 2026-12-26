import type { ConfigService } from '@nestjs/config';
import { formatReceiptEmail } from './receipt-email';
import { readSellerIdentity } from './seller-identity';
import type { ReceiptView } from './receipt.types';

const base: ReceiptView = {
  id: 'r1',
  receiptNumber: 'R-20261129-ABCDEF12',
  kind: 'gems_paypal',
  reference: 'ORDER-1',
  lines: [{ description: 'Gem pack', quantity: 1 }],
  amount: 499,
  currency: 'USD',
  amountUsdCents: null,
  taxIncluded: true,
  withdrawalWaiverAcceptedAt: '2026-11-29T10:00:00.000Z',
  virtualCurrencyNoticeAcceptedAt: '2026-11-29T10:00:00.000Z',
  termsAcceptedVersion: '2026-11-30',
  termsAcceptedAt: '2026-11-28T09:00:00.000Z',
  seller: {
    name: 'Seller',
    address: 'Street 1',
    registrationNumber: 'REG',
    taxId: 'TAX',
    contactEmail: 'help@example.com',
  },
  issuedAt: '2026-11-29T10:00:01.000Z',
  paymentMethod: 'paypal',
  status: 'paid',
  transactionSignature: null,
  explorerUrl: null,
};

describe('formatReceiptEmail', () => {
  it('includes number, total with taxes, waiver, virtual currency notice and seller', () => {
    const { subject, text } = formatReceiptEmail(base);
    expect(subject).toContain('R-20261129-ABCDEF12');
    expect(text).toContain('Total paid: 4.99 USD');
    expect(text).toContain('includes any applicable taxes');
    expect(text).toContain(
      'I understand that I lose my right of withdrawal once delivery starts.',
    );
    expect(text).toContain('no real-world monetary value');
    expect(text).toContain('Seller:');
    expect(text).toContain('Tax ID: TAX');
    expect(text).toContain(
      'Terms of Service accepted: version 2026-11-30 on 2026-11-28T09:00:00.000Z.',
    );
  });

  it('formats ARC totals with the USD equivalent', () => {
    const { text } = formatReceiptEmail({
      ...base,
      currency: 'ARC',
      amount: 1200,
      amountUsdCents: 450,
    });
    expect(text).toContain('Total paid: 1200 ARC (about 4.50 USD');
  });

  it('omits consent lines that were not recorded and never uses em dashes', () => {
    const { text } = formatReceiptEmail({
      ...base,
      withdrawalWaiverAcceptedAt: null,
      virtualCurrencyNoticeAcceptedAt: null,
      termsAcceptedVersion: null,
      termsAcceptedAt: null,
      taxIncluded: false,
    });
    expect(text).not.toContain('Terms of Service accepted');
    expect(text).not.toContain('right of withdrawal');
    expect(text).toContain('shown separately');
    expect(text).not.toContain(String.fromCharCode(0x2014));
  });
});

describe('readSellerIdentity', () => {
  it('uses env values and marks missing ones as placeholders', () => {
    const config = {
      get: (key: string) =>
        key === 'LEGAL_ENTITY_NAME' ? ' Acme LLC ' : undefined,
    } as unknown as ConfigService;
    const seller = readSellerIdentity(config);
    expect(seller.name).toBe('Acme LLC');
    expect(seller.address).toBe('[PLACEHOLDER: set LEGAL_ENTITY_ADDRESS]');
    expect(seller.contactEmail).toBe('[PLACEHOLDER: set LEGAL_CONTACT_EMAIL]');
  });
});
