import { ApiError } from '@/shared/lib/api-client';

export const DELETION_ERROR_CODES = [
  'CONFIRMATION_MISMATCH',
  'INVALID_PASSWORD',
  'REAUTH_REQUIRED',
  'DELETION_ALREADY_PENDING',
] as const;

export type DeletionErrorCode = (typeof DELETION_ERROR_CODES)[number];

function isDeletionErrorCode(value: unknown): value is DeletionErrorCode {
  return (
    typeof value === 'string' &&
    (DELETION_ERROR_CODES as readonly string[]).includes(value)
  );
}

/**
 * Extracts the BE error code (`{ details: { code } }` from the global
 * HttpExceptionFilter). Returns `generic` for anything unknown.
 */
export function deletionErrorCode(err: unknown): DeletionErrorCode | 'generic' {
  if (!(err instanceof ApiError)) return 'generic';
  const data = err.data;
  if (typeof data !== 'object' || data === null) return 'generic';
  const details = (data as { details?: unknown }).details;
  if (typeof details !== 'object' || details === null) return 'generic';
  const code = (details as { code?: unknown }).code;
  return isDeletionErrorCode(code) ? code : 'generic';
}
