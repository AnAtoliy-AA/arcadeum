import { resolveApiUrl } from './api-base';

/**
 * Guest ids are signed by the backend (`POST /auth/guest/session`). The
 * signature is not a secret: it only proves the id was issued by the server,
 * so it is safe to keep in localStorage and to mirror into a cookie for SSR.
 */
export const ANONYMOUS_SIGNATURE_KEY = 'arcadeum_anon_sig';
export const ANONYMOUS_SIGNATURE_COOKIE_NAME = ANONYMOUS_SIGNATURE_KEY;
export const ANONYMOUS_SIGNATURE_PATTERN = /^[0-9a-f]{64}$/;
const ANONYMOUS_ID_KEY = 'arcadeum_anon_id';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

interface GuestSessionResponse {
  anonymousId: string;
  signature: string;
  origin: 'new' | 'legacy';
}

export interface GuestSession {
  anonymousId: string;
  signature: string;
}

let inflight: Promise<GuestSession | null> | null = null;
let failedThisLoad = false;

export function getAnonymousSignature(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const sig = localStorage.getItem(ANONYMOUS_SIGNATURE_KEY);
    return sig && ANONYMOUS_SIGNATURE_PATTERN.test(sig) ? sig : null;
  } catch {
    return null;
  }
}

function persist(session: GuestSession): void {
  localStorage.setItem(ANONYMOUS_ID_KEY, session.anonymousId);
  if (session.signature) {
    localStorage.setItem(ANONYMOUS_SIGNATURE_KEY, session.signature);
    document.cookie = `${ANONYMOUS_SIGNATURE_KEY}=${session.signature}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
  }
}

async function request(legacyId: string | null): Promise<GuestSession | null> {
  const res = await fetch(resolveApiUrl('/auth/guest/session'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify(legacyId ? { legacyAnonymousId: legacyId } : {}),
  });
  if (!res.ok) return null;
  const body = (await res.json()) as GuestSessionResponse;
  return { anonymousId: body.anonymousId, signature: body.signature };
}

/**
 * Makes sure this browser holds a server signed guest id. An existing
 * unsigned id is offered once to the server so the guest keeps local data;
 * if it was already claimed the server returns a fresh id instead. Never
 * throws: without a signature the guest simply stays unverified.
 */
export function ensureGuestSession(
  currentId: string | null,
): Promise<GuestSession | null> {
  if (typeof window === 'undefined' || failedThisLoad) {
    return Promise.resolve(null);
  }
  if (getAnonymousSignature() && currentId) return Promise.resolve(null);
  inflight ??= request(currentId)
    .then((session) => {
      if (session) persist(session);
      else failedThisLoad = true;
      return session;
    })
    .catch(() => {
      failedThisLoad = true;
      return null;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
