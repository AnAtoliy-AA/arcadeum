import { ApiError } from '@/shared/lib/api-client';
import { HttpStatus } from '@/shared/lib/http-status';

/** Backend error codes (`gems.rpcUnavailable`, `arc.notConfigured`, ...). */
const KNOWN = [
  'rpcUnavailable',
  'transactionNotConfirmed',
  'paymentTooLow',
  'invalidTransaction',
  'arcPaymentDisabled',
  'arcPriceUnavailable',
  'signatureAlreadyUsed',
  'notConfigured',
  'wrongToken',
  'invalidAmount',
  'serviceUnavailable',
  'offline',
] as const;

export type ArcErrorKey = (typeof KNOWN)[number];

/** Maps an API error to a translation key under `wallet.arcCheckout.errors`. */
export function arcErrorKey(err: unknown): ArcErrorKey | null {
  const message =
    err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const code = message.split('.').pop() ?? '';
  return (KNOWN as readonly string[]).includes(code)
    ? (code as ArcErrorKey)
    : null;
}

/** Errors worth a retry of the same signature without paying again. */
export function isRetryableArcError(key: ArcErrorKey | null): boolean {
  return key === 'rpcUnavailable' || key === 'transactionNotConfirmed';
}

/** True when the backend rejected the call for a missing/expired session. */
export function isUnauthorizedError(err: unknown): boolean {
  return err instanceof ApiError && err.status === HttpStatus.UNAUTHORIZED;
}

/**
 * Best user-facing reason for a failed payment request: the backend code if
 * it sent one (`arc.notConfigured`, ...), else the HTTP class (5xx means the
 * service is down, a network failure means offline). Null keeps the generic
 * "could not create the payment request" copy.
 */
export function arcCreateErrorKey(err: unknown): ArcErrorKey | null {
  const known = arcErrorKey(err);
  if (known) return known;
  if (err instanceof ApiError) {
    return err.status >= HttpStatus.INTERNAL_SERVER_ERROR
      ? 'serviceUnavailable'
      : null;
  }
  // fetch() rejects with a TypeError on network failure; the api client
  // aborts on timeout (AbortError).
  if (err instanceof TypeError) return 'offline';
  if (err instanceof Error && err.name === 'AbortError') {
    return 'serviceUnavailable';
  }
  return null;
}
