export const SOLO_SYNC_BASE_DELAY_MS = 30_000;
export const SOLO_SYNC_MAX_DELAY_MS = 15 * 60_000;
export const SOLO_SYNC_MAX_ATTEMPTS = 5;

export type SoloSyncFailureKind = 'permanent' | 'transient';

/**
 * 4xx responses (bad payload, auth, forbidden) will fail identically on every
 * retry, so they are permanent. 408 and 429 are the exceptions that explicitly
 * ask the client to try again later. Network errors (no status) and 5xx are
 * transient.
 */
export function classifySoloSyncError(error: unknown): SoloSyncFailureKind {
  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? (error as { status?: unknown }).status
      : undefined;
  if (typeof status !== 'number') return 'transient';
  if (status === 408 || status === 429) return 'transient';
  if (status >= 400 && status < 500) return 'permanent';
  return 'transient';
}

/** Exponential backoff for the nth failed attempt (1-based), capped. */
export function soloSyncBackoffMs(attempt: number): number {
  const exp = Math.max(0, attempt - 1);
  return Math.min(SOLO_SYNC_BASE_DELAY_MS * 2 ** exp, SOLO_SYNC_MAX_DELAY_MS);
}
