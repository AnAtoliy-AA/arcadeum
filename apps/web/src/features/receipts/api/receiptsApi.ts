import { ApiError, apiClient } from '@/shared/lib/api-client';

/** Mirrors `ReceiptView` in apps/be/src/payments/receipts/receipt.types.ts. */
export interface Receipt {
  receiptNumber: string;
  kind: 'gems_paypal' | 'gems_arc' | 'shop_arc' | 'donation' | 'subscription';
  lines: { description: string; quantity: number }[];
  /** US cents for USD, whole tokens for ARC. */
  amount: number;
  currency: 'USD' | 'ARC';
  amountUsdCents: number | null;
  taxIncluded: boolean;
  withdrawalWaiverAcceptedAt: string | null;
  virtualCurrencyNoticeAcceptedAt: string | null;
  termsAcceptedVersion: string | null;
  termsAcceptedAt: string | null;
  seller: Record<string, string>;
  issuedAt: string;
  paymentMethod: 'paypal' | 'arc';
  status: 'paid';
  transactionSignature: string | null;
  explorerUrl: string | null;
}

/** Mirrors `ReceiptPage` in the BE. */
export interface ReceiptPage {
  items: Receipt[];
  total: number;
  page: number;
  pageSize: number;
}

export const RECEIPTS_PAGE_SIZE = 10;

export const receiptsApi = {
  history(page: number, token: string): Promise<ReceiptPage> {
    const query = `page=${page}&pageSize=${RECEIPTS_PAGE_SIZE}`;
    return apiClient.fetch<ReceiptPage>(`/payments/receipts/history?${query}`, {
      token,
      cache: 'no-store',
    });
  },
  /** Resolves `null` when the receipt is missing or belongs to someone else. */
  async detail(receiptNumber: string, token: string): Promise<Receipt | null> {
    try {
      return await apiClient.fetch<Receipt>(
        `/payments/receipts/${encodeURIComponent(receiptNumber)}`,
        { token, cache: 'no-store' },
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  },
};
