/**
 * Purchase guard: no payment call (ARC, PayPal, gems, coins, paid entry)
 * may start without a signed-in session. Guests only have an anonymous id
 * (`anon_...`), never a userId or access token, so they fail this check.
 */
export interface SessionGateInput {
  accessToken?: string | null;
  userId?: string | null;
  /**
   * The server render saw a valid auth cookie. After a reload the in-memory
   * access token is restored lazily from that cookie, so this hint keeps a
   * signed-in user from being prompted during the restore window.
   */
  serverAuthenticated?: boolean;
}

const GUEST_ID = /^anon_/;

/** Query param a page reads to reopen the purchase the user started. */
export const RESUME_PARAM = 'resume';

export function hasPaymentSession({
  accessToken,
  userId,
  serverAuthenticated,
}: SessionGateInput): boolean {
  if (serverAuthenticated === true) return true;
  if (userId && GUEST_ID.test(userId)) return false;
  // The server saw no auth cookie: only a live in-memory token counts, a
  // persisted userId alone may belong to an expired session.
  if (serverAuthenticated === false) return Boolean(accessToken);
  return Boolean(accessToken) || Boolean(userId);
}

/**
 * Current path with `resume=<intent>` set, so the page can reopen the same
 * purchase after sign-in. Strips any previous resume value.
 */
export function withResumeIntent(
  pathWithSearch: string,
  intent: string | null,
): string {
  const [beforeHash, hash] = pathWithSearch.split('#', 2);
  const [path, search = ''] = (beforeHash ?? '').split('?', 2);
  const params = new URLSearchParams(search);
  params.delete(RESUME_PARAM);
  if (intent) params.set(RESUME_PARAM, intent);
  const query = params.toString();
  return `${path}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
}

/** Resume intents: `arc:<itemId>`, `buy:<itemId>`, `gems-arc:<packageId>`. */
export type ResumeKind = 'arc' | 'buy' | 'gems-arc' | 'gems-paypal';

export function resumeIntent(kind: ResumeKind, subjectId: string): string {
  return `${kind}:${subjectId}`;
}

export function parseResumeIntent(
  raw: string | null | undefined,
): { kind: ResumeKind; subjectId: string } | null {
  if (!raw) return null;
  const idx = raw.indexOf(':');
  if (idx <= 0) return null;
  const kind = raw.slice(0, idx);
  const subjectId = raw.slice(idx + 1);
  if (!subjectId || !/^[\w.-]{1,128}$/.test(subjectId)) return null;
  if (
    kind !== 'arc' &&
    kind !== 'buy' &&
    kind !== 'gems-arc' &&
    kind !== 'gems-paypal'
  ) {
    return null;
  }
  return { kind, subjectId };
}
