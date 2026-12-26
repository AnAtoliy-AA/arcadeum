import type {
  ReceiptCurrency,
  ReceiptKind,
} from './schemas/purchase-receipt.schema';

/** Receipt as returned by `GET /payments/receipts`. */
export interface ReceiptView {
  id: string;
  receiptNumber: string;
  kind: ReceiptKind;
  reference: string;
  lines: { description: string; quantity: number }[];
  /** US cents for USD, whole tokens for ARC. */
  amount: number;
  currency: ReceiptCurrency;
  amountUsdCents: number | null;
  taxIncluded: boolean;
  withdrawalWaiverAcceptedAt: string | null;
  virtualCurrencyNoticeAcceptedAt: string | null;
  /** Terms of Service version accepted before the purchase, if any. */
  termsAcceptedVersion: string | null;
  termsAcceptedAt: string | null;
  seller: Record<string, string>;
  issuedAt: string;
  /** How the buyer paid, derived from `kind`. */
  paymentMethod: 'paypal' | 'arc';
  /** Receipts only exist for completed purchases. Refunds are manual. */
  status: 'paid';
  /** Solana transaction signature for ARC payments, otherwise null. */
  transactionSignature: string | null;
  /** Block explorer link for `transactionSignature` (cluster per config). */
  explorerUrl: string | null;
}

/** Page of receipts as returned by `GET /payments/receipts/history`. */
export interface ReceiptPage {
  items: ReceiptView[];
  total: number;
  page: number;
  pageSize: number;
}
