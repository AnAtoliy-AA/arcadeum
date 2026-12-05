'use client';

import { useEffect } from 'react';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { moderationApi } from '../api';
import { useModerationStore } from '../store/moderationStore';

/**
 * Loads the current user's block list into the moderation store once per
 * session so chat surfaces can hide messages from blocked users. Failures
 * are non-fatal: chat simply shows everything until the next load.
 */
export function useBlockedUsersSync(): void {
  const { snapshot, hydrated } = useSessionTokens();
  const token = snapshot.accessToken;
  const loaded = useModerationStore((s) => s.blockedLoaded);
  const setBlockedIds = useModerationStore((s) => s.setBlockedIds);
  const reset = useModerationStore((s) => s.reset);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      reset();
      return;
    }
    if (loaded) return;
    const controller = new AbortController();
    moderationApi
      .listBlockedIds({ token, signal: controller.signal })
      .then(setBlockedIds)
      .catch(() => {
        /* keep chat usable; retry on next mount */
      });
    return () => controller.abort();
  }, [hydrated, token, loaded, setBlockedIds, reset]);
}
