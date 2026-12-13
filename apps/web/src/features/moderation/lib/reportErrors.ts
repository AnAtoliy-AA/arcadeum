import { ApiError } from '@/shared/lib/api-client';

export type ReportErrorKind = 'limit' | 'generic';

/** Map a failed report request to the message the dialog should show. */
export function classifyReportError(err: unknown): ReportErrorKind {
  if (err instanceof ApiError && err.status === 429) return 'limit';
  return 'generic';
}

export type ChatRestriction = {
  reason: 'muted' | 'blocked' | 'filtered';
  mutedUntil: string | null;
};

/**
 * Parse the `chat_restricted` payload the BE sends when a chat message is
 * refused (mute, block or word filter). Returns null for anything else.
 */
export function parseChatRestriction(payload: unknown): ChatRestriction | null {
  if (!payload || typeof payload !== 'object') return null;
  const p = payload as Record<string, unknown>;
  const inner =
    p.message && typeof p.message === 'object'
      ? (p.message as Record<string, unknown>)
      : p;
  if (inner.message !== 'chat_restricted') return null;
  const reason = inner.reason;
  if (reason !== 'muted' && reason !== 'blocked' && reason !== 'filtered') {
    return null;
  }
  return {
    reason,
    mutedUntil: typeof inner.mutedUntil === 'string' ? inner.mutedUntil : null,
  };
}
