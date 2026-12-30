/** Webhook envelope as PayPal sends it (only the fields we read). */
export interface PayPalWebhookEvent {
  id?: string;
  event_type?: string;
  resource?: PayPalWebhookResource;
}

interface PayPalMoney {
  currency_code?: string;
  value?: string;
}

export interface PayPalWebhookResource {
  id?: string;
  status?: string;
  amount?: PayPalMoney;
  dispute_amount?: PayPalMoney;
  supplementary_data?: {
    related_ids?: { order_id?: string; capture_id?: string };
  };
  links?: { href?: string; rel?: string }[];
  disputed_transactions?: { seller_transaction_id?: string }[];
}

export type RefundKind = 'refund' | 'reversal' | 'dispute';

export interface ParsedRefundEvent {
  eventId: string;
  eventType: string;
  kind: RefundKind;
  /** Order id when the event carries it. */
  orderId: string | null;
  /** Capture id to resolve the order from when `orderId` is null. */
  captureId: string | null;
  /** Affected amount in USD cents, or null when the whole payment. */
  amountCents: number | null;
}

const KINDS: Record<string, RefundKind> = {
  'PAYMENT.CAPTURE.REFUNDED': 'refund',
  'PAYMENT.CAPTURE.REVERSED': 'reversal',
  'CUSTOMER.DISPUTE.CREATED': 'dispute',
};

function toCents(money: PayPalMoney | undefined): number | null {
  if (!money || money.currency_code !== 'USD' || !money.value) return null;
  const n = Number(money.value);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}

function captureIdFromLinks(r: PayPalWebhookResource): string | null {
  const up = r.links?.find((l) => l.rel === 'up')?.href;
  const m = up ? /\/payments\/captures\/([A-Za-z0-9]+)/.exec(up) : null;
  return m ? m[1] : null;
}

/** Null for any event type we do not act on or a malformed event. */
export function parsePayPalRefundEvent(
  event: PayPalWebhookEvent,
): ParsedRefundEvent | null {
  const kind = event.event_type ? KINDS[event.event_type] : undefined;
  const r = event.resource;
  if (!kind || !r || !event.id) return null;
  const related = r.supplementary_data?.related_ids;
  const captureId =
    related?.capture_id ??
    r.disputed_transactions?.[0]?.seller_transaction_id ??
    captureIdFromLinks(r) ??
    (kind === 'reversal' ? (r.id ?? null) : null);
  return {
    eventId: event.id,
    eventType: event.event_type as string,
    kind,
    orderId: related?.order_id ?? null,
    captureId: captureId ?? null,
    amountCents: toCents(kind === 'dispute' ? r.dispute_amount : r.amount),
  };
}
