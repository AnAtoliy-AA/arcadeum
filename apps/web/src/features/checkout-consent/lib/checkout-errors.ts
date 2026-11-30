import { ApiError } from '@/shared/lib/api-client';

/** Translation keys under `wallet.checkoutConsent.errors` for blocked checkouts. */
export type CheckoutBlockKey =
  | 'regionBlocked'
  | 'cryptoRestricted'
  | 'vpnBlocked'
  | 'unverified'
  | 'ageRestricted'
  | 'ageUndeclared'
  | 'riskAckRequired';

interface BlockBody {
  code?: unknown;
  message?: unknown;
  band?: unknown;
}

const CODE_TO_KEY: Record<string, CheckoutBlockKey> = {
  GEO_SANCTIONED: 'regionBlocked',
  PAID_ENTRY_REGION_BLOCKED: 'regionBlocked',
  GEO_CRYPTO_RESTRICTED: 'cryptoRestricted',
  GEO_VPN_BLOCKED: 'vpnBlocked',
  GEO_UNVERIFIED: 'unverified',
  ARC_RISK_ACK_REQUIRED: 'riskAckRequired',
};

/**
 * Maps a backend 403 (geo-block, age policy, ARC risk acknowledgement) to a
 * user-facing message key. Accepts an ApiError or a raw response body.
 * Returns null for anything that is not a known compliance block.
 */
export function checkoutBlockKey(errOrBody: unknown): CheckoutBlockKey | null {
  const body: unknown =
    errOrBody instanceof ApiError ? errOrBody.data : errOrBody;
  if (!body || typeof body !== 'object') return null;
  const { code, message, band } = body as BlockBody;
  if (typeof code === 'string' && code in CODE_TO_KEY) {
    return CODE_TO_KEY[code] ?? null;
  }
  if (message === 'age_restricted') {
    return band === 'undeclared' ? 'ageUndeclared' : 'ageRestricted';
  }
  return null;
}
