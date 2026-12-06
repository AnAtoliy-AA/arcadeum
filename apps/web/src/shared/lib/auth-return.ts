import { LOCALE_SLUGS } from '@/shared/config/locale-slugs';

const AUTH_SLUGS: ReadonlySet<string> = new Set(
  Object.values(LOCALE_SLUGS).map((slugs) => slugs.auth),
);

/** `/auth`, `/en/auth`, `/fr/connexion`, `/ru/vhod/callback`, ... */
function isAuthPath(path: string): boolean {
  const segments = path.split('/').filter(Boolean);
  const first = segments[0];
  const second = segments[1];
  if (first && AUTH_SLUGS.has(first)) return true;
  return Boolean(
    first && first.length === 2 && second && AUTH_SLUGS.has(second),
  );
}

/** Query param the auth page reads to send the user back after sign-in. */
export const RETURN_TO_PARAM = 'returnTo';

/**
 * Accepts only same-origin relative paths so the return URL cannot be used
 * as an open redirect (`//evil.com`, `/\evil.com`, `https://...`, `/auth`).
 */
export function sanitizeReturnTo(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  // Control characters (tab, newline) are stripped by URL parsers and can
  // turn `/\t/evil.com` into `//evil.com`: refuse them outright.
  if (/[\u0000-\u001f\u007f]/.test(raw)) return null;
  const value = raw.trim();
  if (!value.startsWith('/')) return null;
  if (value.startsWith('//') || value.startsWith('/\\')) return null;
  const path = value.split(/[?#]/)[0] ?? '';
  // Never bounce back to the auth page itself (any locale or slug).
  if (isAuthPath(path)) return null;
  return value;
}

/** `/auth?returnTo=...` for the given in-app path. */
export function buildSignInHref(returnTo: string | null | undefined): string {
  const safe = sanitizeReturnTo(returnTo);
  if (!safe) return '/auth';
  return `/auth?${RETURN_TO_PARAM}=${encodeURIComponent(safe)}`;
}

/**
 * The return URL survives OAuth round-trips (Google/Apple/Discord leave the
 * site, so the query string is lost) in sessionStorage: tab scoped and gone
 * when the tab closes. Every read is sanitised again.
 */
const KEY = 'arcadeum.auth.returnTo';

export function rememberReturnTo(raw: string | null | undefined): void {
  const safe = sanitizeReturnTo(raw);
  try {
    if (safe) window.sessionStorage.setItem(KEY, safe);
    else window.sessionStorage.removeItem(KEY);
  } catch {
    // Storage blocked (private mode): the query param still works for
    // email sign-in; OAuth falls back to the home page.
  }
}

export function peekReturnTo(): string | null {
  try {
    return sanitizeReturnTo(window.sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function consumeReturnTo(): string | null {
  const value = peekReturnTo();
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  return value;
}
