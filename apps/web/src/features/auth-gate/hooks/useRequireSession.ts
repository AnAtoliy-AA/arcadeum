'use client';

import { useCallback } from 'react';
import { useSessionStore } from '@/entities/session/store/sessionStore';
import { useSignInPromptStore } from '../store/signInPromptStore';
import { hasPaymentSession, withResumeIntent } from '../lib/session-gate';

export interface RequireSessionOptions {
  /** Reopen this purchase after sign-in, e.g. `arc:<itemId>`. */
  resume?: string | null;
  /** Explicit return path; defaults to the current page. */
  returnTo?: string;
}

function currentPath(): string {
  if (typeof window === 'undefined') return '/';
  const { pathname, search, hash } = window.location;
  return `${pathname}${search}${hash}`;
}

/**
 * Purchase entry points call `requireSession()` before starting any payment.
 * Signed in: returns true. Signed out or guest: opens the sign-in prompt
 * (which returns the user to this page, with the resume intent) and returns
 * false, so no payment request is ever sent without a session.
 *
 * `serverAuthenticated` is the server render's cookie check; it covers the
 * short window after a reload before the access token is restored.
 */
export function useRequireSession(serverAuthenticated?: boolean) {
  const accessToken = useSessionStore((s) => s.snapshot.accessToken);
  const userId = useSessionStore((s) => s.snapshot.userId);
  const show = useSignInPromptStore((s) => s.show);

  const isSignedIn = hasPaymentSession({
    accessToken,
    userId,
    serverAuthenticated,
  });

  const promptSignIn = useCallback(
    (options: RequireSessionOptions = {}) => {
      const base = options.returnTo ?? currentPath();
      show(withResumeIntent(base, options.resume ?? null));
    },
    [show],
  );

  const requireSession = useCallback(
    (options: RequireSessionOptions = {}): boolean => {
      if (isSignedIn) return true;
      promptSignIn(options);
      return false;
    },
    [isSignedIn, promptSignIn],
  );

  return { isSignedIn, requireSession, promptSignIn };
}
