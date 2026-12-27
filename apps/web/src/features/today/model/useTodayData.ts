'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSessionStore } from '@/entities/session/store/sessionStore';
import { apiClient } from '@/shared/lib/api-client';
import type { DailyChallengesStatus } from '@/features/daily-challenges/server/daily-challenges.types';
import type { DailyRewardStatus } from '@/features/daily-rewards/server/daily-rewards.types';

/**
 * `loading`: session not resolved yet (render nothing, zero layout shift).
 * `guest`: no signed-in user. `ready`: data loaded. `error`: BE unreachable.
 */
export type TodayPhase = 'loading' | 'guest' | 'ready' | 'error';

export interface TodayData {
  phase: TodayPhase;
  reward: DailyRewardStatus | null;
  challenges: DailyChallengesStatus | null;
  token: string | null;
  /** Re-fetch after a claim so progress and rewards stay truthful. */
  refresh: () => void;
}

export function useTodayData(): TodayData {
  const hydrated = useSessionStore((s) => s.hydrated);
  const accessToken = useSessionStore((s) => s.snapshot.accessToken);
  const hasRestorable = useSessionStore(
    (s) => !!(s.snapshot.userId || s.snapshot.refreshToken),
  );
  const [fetched, setFetched] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [reward, setReward] = useState<DailyRewardStatus | null>(null);
  const [challenges, setChallenges] = useState<DailyChallengesStatus | null>(
    null,
  );
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!hydrated) return undefined;
    if (!accessToken) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const [r, c] = await Promise.all([
          apiClient.get<DailyRewardStatus>('/daily-rewards/me'),
          apiClient
            .get<DailyChallengesStatus>('/daily-challenges/me')
            .catch(() => null),
        ]);
        if (cancelled) return;
        setReward(r);
        setChallenges(c);
        setFetched('ready');
      } catch {
        if (!cancelled) setFetched('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, accessToken, version]);

  // A stored session still being restored must not flash the guest variant.
  let phase: TodayPhase = fetched;
  if (!hydrated) phase = 'loading';
  else if (!accessToken) phase = hasRestorable ? 'loading' : 'guest';

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  return { phase, reward, challenges, token: accessToken || null, refresh };
}
