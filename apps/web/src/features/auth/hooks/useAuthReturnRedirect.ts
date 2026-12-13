'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  RETURN_TO_PARAM,
  consumeReturnTo,
  rememberReturnTo,
  sanitizeReturnTo,
} from '@/shared/lib/auth-return';

/**
 * `/auth?returnTo=/en/shop?resume=arc:item` sends the user back to where a
 * sign-in prompt started once a session exists (email/password, register).
 * OAuth callbacks are left to useOAuth, which consumes the same stored value.
 */
export function useAuthReturnRedirect(hasSession: boolean) {
  const router = useRouter();

  // Capture (or clear) the return URL when the auth page opens.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('code') || params.has('state')) return; // OAuth callback
    rememberReturnTo(sanitizeReturnTo(params.get(RETURN_TO_PARAM)));
  }, []);

  useEffect(() => {
    if (!hasSession) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('code') || params.has('state')) return;
    const target = consumeReturnTo();
    if (!target) return;
    router.replace(target);
    router.refresh();
  }, [hasSession, router]);
}
