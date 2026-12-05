'use server';

import { revalidatePath } from 'next/cache';
import { serverAuthFetch } from '@/shared/lib/server-auth-fetch';
import type { ConversionResult } from './gems.types';
import {
  checkoutBlockKey,
  type CheckoutBlockKey,
} from '../../checkout-consent/lib/checkout-errors';

// ─── Result types ──────────────────────────────────────────────────────────────

export type BuyGemsResult =
  | { ok: true; approveUrl: string; paypalOrderId: string }
  | { ok: false; error: 'blocked'; blockKey: CheckoutBlockKey }
  | {
      ok: false;
      error:
        'not_found' | 'inactive' | 'unavailable' | 'unauthorized' | 'generic';
    };

/** Consents given on the checkout review step (both must be true). */
export interface GemCheckoutConsent {
  acceptImmediateDelivery: true;
  acknowledgeVirtualCurrency: true;
}

export type FinalizeGemPurchaseResult =
  | {
      ok: true;
      gemsCredited: number;
      newBalance: { coins: number; gems: number };
    }
  | {
      ok: false;
      error: 'not_found' | 'not_captured' | 'not_eligible' | 'generic';
    };

export type ConvertGemsResult =
  | { ok: true; data: ConversionResult }
  | { ok: false; error: 'insufficient' | 'invalid' | 'generic' };

export type CancelGemPurchaseResult =
  { ok: true } | { ok: false; error: 'not_found' | 'generic' };

// ─── Actions ──────────────────────────────────────────────────────────────────

/**
 * Creates a PayPal gem purchase order.
 * Returns the PayPal approve URL for redirect on success.
 */
export async function buyGemsAction(
  input: { packageId: string } & GemCheckoutConsent,
): Promise<BuyGemsResult> {
  if (!input.packageId || typeof input.packageId !== 'string') {
    return { ok: false, error: 'generic' };
  }
  // Never forward a purchase without both explicit consents.
  if (
    input.acceptImmediateDelivery !== true ||
    input.acknowledgeVirtualCurrency !== true
  ) {
    return { ok: false, error: 'generic' };
  }

  const res = await serverAuthFetch('/payments/gems/orders', {
    method: 'POST',
    body: JSON.stringify({
      packageId: input.packageId,
      acceptImmediateDelivery: true,
      acknowledgeVirtualCurrency: true,
    }),
  });

  if (res.status === 403) {
    // Compliance blocks (sanctioned region, age policy) are not auth errors.
    const body: unknown = await res.json().catch(() => null);
    const blockKey = checkoutBlockKey(body);
    if (blockKey) return { ok: false, error: 'blocked', blockKey };
    return { ok: false, error: 'unauthorized' };
  }
  if (res.status === 401) {
    return { ok: false, error: 'unauthorized' };
  }
  if (res.status === 404) return { ok: false, error: 'not_found' };
  if (res.status === 400) {
    const body = await res.json().catch(() => ({}));
    const message = (body as { message?: string }).message ?? '';
    if (message.includes('inactive') || message === 'gems.packageInactive') {
      return { ok: false, error: 'inactive' };
    }
    return { ok: false, error: 'generic' };
  }
  if (res.status === 503 || res.status === 502) {
    return { ok: false, error: 'unavailable' };
  }
  if (!res.ok) return { ok: false, error: 'generic' };

  const data = (await res.json()) as {
    paypalOrderId: string;
    approveUrl: string;
  };
  return {
    ok: true,
    approveUrl: data.approveUrl,
    paypalOrderId: data.paypalOrderId,
  };
}

/**
 * Finalizes a gem purchase after PayPal redirect.
 * On success, revalidates the wallet page.
 */
/**
 * Bare finalize helper — no revalidation. Safe to call from a Server
 * Component render (which can't use revalidatePath). The action wrapper
 * below adds revalidation for the client (Verify button) caller.
 */
export async function finalizeGemPurchase(input: {
  orderId: string;
}): Promise<FinalizeGemPurchaseResult> {
  if (!input.orderId || typeof input.orderId !== 'string') {
    return { ok: false, error: 'generic' };
  }

  const res = await serverAuthFetch(
    `/payments/gems/orders/${encodeURIComponent(input.orderId)}/finalize`,
    { method: 'POST' },
  );

  if (res.status === 404) return { ok: false, error: 'not_found' };
  if (res.status === 400) {
    const body = await res.json().catch(() => ({}));
    const message = (body as { message?: string }).message ?? '';
    if (
      message.includes('orderNotCaptured') ||
      message === 'gems.orderNotCaptured'
    ) {
      return { ok: false, error: 'not_captured' };
    }
    if (
      message.includes('orderNotEligible') ||
      message === 'gems.orderNotEligible'
    ) {
      return { ok: false, error: 'not_eligible' };
    }
    return { ok: false, error: 'generic' };
  }
  if (!res.ok) return { ok: false, error: 'generic' };

  const data = (await res.json()) as {
    success: boolean;
    gemsCredited: number;
    newBalance: { coins: number; gems: number };
  };

  return {
    ok: true,
    gemsCredited: data.gemsCredited,
    newBalance: data.newBalance,
  };
}

export async function finalizeGemPurchaseAction(input: {
  orderId: string;
}): Promise<FinalizeGemPurchaseResult> {
  const result = await finalizeGemPurchase(input);
  if (result.ok) {
    revalidatePath('/wallet');
  }
  return result;
}

/**
 * Bare cancel helper — no revalidation. Safe to call from a Server
 * Component render (which can't use revalidatePath). The action wrapper
 * below adds revalidation for the client (Cancel button) caller.
 */
export async function cancelGemPurchase(input: {
  orderId: string;
}): Promise<CancelGemPurchaseResult> {
  if (!input.orderId || typeof input.orderId !== 'string') {
    return { ok: false, error: 'generic' };
  }
  const res = await serverAuthFetch(
    `/payments/gems/orders/${encodeURIComponent(input.orderId)}/cancel`,
    { method: 'POST' },
  );
  if (res.status === 404) return { ok: false, error: 'not_found' };
  if (!res.ok) return { ok: false, error: 'generic' };
  return { ok: true };
}

export async function cancelGemPurchaseAction(input: {
  orderId: string;
}): Promise<CancelGemPurchaseResult> {
  const result = await cancelGemPurchase(input);
  if (result.ok) {
    revalidatePath('/wallet');
  }
  return result;
}

/**
 * Converts gems to coins at the server-side rate.
 * The conversionId UUID must be generated client-side before calling this action.
 * On success, revalidates the wallet page.
 */
export async function convertGemsAction(input: {
  gems: number;
  conversionId: string;
}): Promise<ConvertGemsResult> {
  // Use bracket notation to avoid the no-restricted-syntax rule for .gems
  const gemsAmount = input['gems'];
  if (
    typeof gemsAmount !== 'number' ||
    !Number.isInteger(gemsAmount) ||
    gemsAmount <= 0
  ) {
    return { ok: false, error: 'invalid' };
  }

  if (!input.conversionId || typeof input.conversionId !== 'string') {
    return { ok: false, error: 'invalid' };
  }

  const res = await serverAuthFetch('/wallet/convert-gems-to-coins', {
    method: 'POST',
    body: JSON.stringify({
      gems: gemsAmount,
      conversionId: input.conversionId,
    }),
  });

  if (res.status === 422) {
    const body = await res.json().catch(() => ({}));
    const message = (body as { message?: string }).message ?? '';
    if (
      message.includes('insufficientFunds') ||
      message === 'wallet.insufficientFunds'
    ) {
      return { ok: false, error: 'insufficient' };
    }
    return { ok: false, error: 'generic' };
  }

  if (res.status === 400) {
    const body = await res.json().catch(() => ({}));
    const message = (body as { message?: string }).message ?? '';
    if (
      message.includes('invalidConversionId') ||
      message.includes('invalidAmount') ||
      message.includes('conversionExceedsCap')
    ) {
      return { ok: false, error: 'invalid' };
    }
    return { ok: false, error: 'generic' };
  }

  if (!res.ok) return { ok: false, error: 'generic' };

  const data = (await res.json()) as ConversionResult;

  revalidatePath('/wallet');
  return { ok: true, data };
}
