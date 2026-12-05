import { WITHDRAWAL_WAIVER_TEXT_EN } from './consent/checkout-consent.constants';
import type { ReceiptView } from './receipt.types';

function formatAmount(view: ReceiptView): string {
  if (view.currency === 'USD') return `${(view.amount / 100).toFixed(2)} USD`;
  const usd =
    view.amountUsdCents !== null
      ? ` (about ${(view.amountUsdCents / 100).toFixed(2)} USD at purchase time)`
      : '';
  return `${view.amount} ARC${usd}`;
}

/**
 * Plain-text receipt email (same format as the other transactional emails).
 * Includes the seller identity, what was bought, the total, and the record
 * of the withdrawal-waiver consent required for immediate digital delivery.
 */
export function formatReceiptEmail(view: ReceiptView): {
  subject: string;
  text: string;
} {
  const seller = view.seller;
  const lines = [
    'Thank you for your purchase. This is your receipt.',
    '',
    `Receipt number: ${view.receiptNumber}`,
    `Date: ${view.issuedAt}`,
    `Payment reference: ${view.reference}`,
    '',
    'Items:',
    ...view.lines.map((l) => `- ${l.description} x ${l.quantity}`),
    '',
    `Total paid: ${formatAmount(view)}`,
    view.taxIncluded
      ? 'The total is the final price and includes any applicable taxes.'
      : 'Taxes, where applicable, are shown separately by the payment provider.',
    '',
  ];
  if (view.withdrawalWaiverAcceptedAt) {
    lines.push(
      `Before paying, on ${view.withdrawalWaiverAcceptedAt}, you confirmed: "${WITHDRAWAL_WAIVER_TEXT_EN}"`,
      '',
    );
  }
  if (view.virtualCurrencyNoticeAcceptedAt) {
    lines.push(
      'Virtual items and currency have no real-world monetary value and cannot be exchanged for cash or withdrawn.',
      '',
    );
  }
  if (view.termsAcceptedVersion) {
    const when = view.termsAcceptedAt ? ` on ${view.termsAcceptedAt}` : '';
    lines.push(
      `Terms of Service accepted: version ${view.termsAcceptedVersion}${when}.`,
      '',
    );
  }
  lines.push(
    'Seller:',
    seller.name ?? '',
    seller.address ?? '',
    `Registration: ${seller.registrationNumber ?? ''}`,
    `Tax ID: ${seller.taxId ?? ''}`,
    `Contact: ${seller.contactEmail ?? ''}`,
  );
  return {
    subject: `Your Arcadeum receipt ${view.receiptNumber}`,
    text: lines.join('\n'),
  };
}
