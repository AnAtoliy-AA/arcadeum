'use client';

import { useCallback, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useSessionStore } from '@/entities/session/store/sessionStore';
import { logoutSession } from '@/entities/session/api/authApi';
import { useAgeStatusStore } from '../model/ageStatusStore';
import { AgeDeclarationModal } from './AgeDeclarationModal';

/**
 * Mounted once (RootModals). For every signed-in user without a date of
 * birth on file, opens the blocking age prompt; it reappears on every
 * page load until answered, so it cannot be missed.
 */
export function AgePromptHost() {
  const pathname = usePathname();
  const hydrated = useSessionStore((s) => s.hydrated);
  const userId = useSessionStore((s) => s.snapshot.userId);
  const accessToken = useSessionStore((s) => s.snapshot.accessToken);
  const clearTokens = useSessionStore((s) => s.clearTokens);
  const { status, loadState, submitting, submitError, load, declare, reset } =
    useAgeStatusStore();

  useEffect(() => {
    if (!hydrated) return;
    if (userId && accessToken) {
      void load(userId);
    } else {
      reset();
    }
  }, [hydrated, userId, accessToken, load, reset]);

  const handleSignOut = useCallback(async () => {
    await logoutSession().catch(() => {});
    await clearTokens();
    reset();
    window.location.replace('/');
  }, [clearTokens, reset]);

  // A banned person in a restricted session must reach the appeal page.
  if (pathname?.endsWith('/moderation')) return null;
  if (loadState !== 'ready' || !status) return null;
  const locked = status.band === 'under_minimum';
  const open = locked || !status.declared;
  if (!open) return null;

  return (
    <AgeDeclarationModal
      open
      minimumAge={status.minimumAge}
      locked={locked}
      submitting={submitting}
      submitFailed={submitError}
      onSubmit={(dob) => void declare(dob)}
      onSignOut={() => void handleSignOut()}
    />
  );
}
