import type { PayPalWebhookEvent } from '../paypal-refund-event';

/**
 * Trimmed copies of PayPal's documented webhook payloads (ids are sample
 * values, not real transactions).
 */
export const REFUNDED_FULL: PayPalWebhookEvent = {
  id: 'WH-2WR32451HC0233532-67976317FL4543714',
  event_type: 'PAYMENT.CAPTURE.REFUNDED',
  resource: {
    id: '1JU08902781691411',
    status: 'COMPLETED',
    amount: { currency_code: 'USD', value: '4.99' },
    supplementary_data: {
      related_ids: {
        order_id: 'ORDER17CHARS000001',
        capture_id: 'CAP2GG279541U471931P',
      },
    },
    links: [
      {
        href: 'https://api-m.paypal.com/v2/payments/refunds/1JU08902781691411',
        rel: 'self',
      },
      {
        href: 'https://api-m.paypal.com/v2/payments/captures/2GG279541U471931P',
        rel: 'up',
      },
    ],
  },
};

export const REFUNDED_PARTIAL: PayPalWebhookEvent = {
  ...REFUNDED_FULL,
  id: 'WH-PARTIAL-0001',
  resource: {
    ...REFUNDED_FULL.resource,
    amount: { currency_code: 'USD', value: '2.00' },
  },
};

/** Carries only the capture link, no related ids: order must be resolved. */
export const REVERSED_NO_ORDER: PayPalWebhookEvent = {
  id: 'WH-REVERSED-0001',
  event_type: 'PAYMENT.CAPTURE.REVERSED',
  resource: {
    id: '0SY79012J1451503G',
    status: 'REVERSED',
    amount: { currency_code: 'USD', value: '4.99' },
    links: [
      {
        href: 'https://api-m.paypal.com/v2/payments/captures/2GG279541U471931P',
        rel: 'up',
      },
    ],
  },
};

export const DISPUTE_CREATED: PayPalWebhookEvent = {
  id: 'WH-DISPUTE-0001',
  event_type: 'CUSTOMER.DISPUTE.CREATED',
  resource: {
    id: 'PP-D-27803',
    disputed_transactions: [{ seller_transaction_id: '2GG279541U471931P' }],
    dispute_amount: { currency_code: 'USD', value: '4.99' },
  },
};

export const UNRELATED: PayPalWebhookEvent = {
  id: 'WH-OTHER-0001',
  event_type: 'PAYMENT.CAPTURE.COMPLETED',
  resource: { id: 'X' },
};
