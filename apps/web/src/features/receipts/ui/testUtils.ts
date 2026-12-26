import type { Receipt } from '../api/receiptsApi';

export const paypalReceipt: Receipt = {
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
    name: 'Test Seller Ltd',
    address: '[PLACEHOLDER: set LEGAL_ENTITY_ADDRESS]',
    registrationNumber: '123',
    taxId: 'TAX1',
    contactEmail: 'legal@example.test',
  },
  issuedAt: '2026-11-01T10:00:00.000Z',
  paymentMethod: 'paypal',
  status: 'paid',
  transactionSignature: null,
  explorerUrl: null,
};

export const arcReceipt: Receipt = {
  ...paypalReceipt,
  receiptNumber: 'R-20261102-BBBBBBBB',
  kind: 'gems_arc',
  currency: 'ARC',
  amount: 1200,
  amountUsdCents: 350,
  paymentMethod: 'arc',
  transactionSignature: 'TestSig111',
  explorerUrl: 'https://solscan.io/tx/TestSig111?cluster=devnet',
};
