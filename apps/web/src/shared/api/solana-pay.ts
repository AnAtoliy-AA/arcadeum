import { apiClient } from '@/shared/lib/api-client';

export interface SolanaPayRequest {
  sessionId: string;
  solanaPayUrl: string;
  amount: number;
  tokenAddress: string;
  recipient: string;
  reference: string;
}

export interface SolanaPayStatus {
  status: 'pending' | 'confirmed' | 'failed' | 'expired';
  signature?: string;
  /** Confirmed after the request window closed. */
  late?: boolean;
  /** Machine readable cause when `failed`. */
  reason?: string;
}

export type ArcPriceStatus = 'ok' | 'stale' | 'unavailable' | 'unconfigured';

export interface ArcPricing {
  arcUsdPrice: number;
  /** Anything but `ok` means the price must not be shown or used. */
  priceStatus: ArcPriceStatus;
  priceSource: string | null;
  priceAgeSeconds: number | null;
  gemToUsdRate: number;
  discountPercent: number;
  gemsAllowArc: boolean;
  shopAllowArc: boolean;
}

export interface SolanaPayCheckout {
  purpose: 'gems' | 'shop';
  /** Gem package id or shop item id. */
  subjectId: string;
}

/**
 * Creates the Solana Pay request. Only call after the buyer confirmed the
 * checkout review (immediate delivery + virtual-currency notice): the flags
 * are stored by the backend as the consent record of this purchase.
 */
export async function createSolanaPayRequest(
  amount: number,
  tokenAddress: string,
  checkout: SolanaPayCheckout,
  token?: string,
): Promise<SolanaPayRequest> {
  return apiClient.post<SolanaPayRequest>(
    '/solana/pay/create',
    {
      amount,
      tokenAddress,
      purpose: checkout.purpose,
      subjectId: checkout.subjectId,
      acceptImmediateDelivery: true,
      acknowledgeVirtualCurrency: true,
    },
    { token },
  );
}

export async function getSolanaPayStatus(
  sessionId: string,
  token?: string,
): Promise<SolanaPayStatus> {
  return apiClient.get<SolanaPayStatus>(`/solana/pay/status/${sessionId}`, {
    token,
  });
}

export async function getArcPricing(): Promise<ArcPricing> {
  return apiClient.get<ArcPricing>('/solana/pricing');
}
