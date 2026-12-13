'use client';

import { useEffect } from 'react';
import { useSoloScoreStore } from '../store/soloScoreStore';
import { soloScoresApi } from '@/shared/api/soloScores';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import {
  classifySoloSyncError,
  SOLO_SYNC_MAX_ATTEMPTS,
  soloSyncBackoffMs,
} from '../lib/soloSyncPolicy';

const REPLAY_LIMIT = 50;
const REPLAY_MIN_INTERVAL_MS = 60_000;

let lastReplayAt = 0;
let failedAttempts = 0;
let retryNotBefore = 0;
// A permanent 4xx (e.g. 400) repeats on every retry. Stop for the rest of the
// page session; records stay in local storage and replay on the next load,
// after the server/client mismatch has been fixed.
let gaveUp = false;
let inFlight = false;

/** Test helper: reset module-level retry state. */
export function __resetSoloScoresReplayState(): void {
  lastReplayAt = 0;
  failedAttempts = 0;
  retryNotBefore = 0;
  gaveUp = false;
  inFlight = false;
}

export function useSoloScoresReplay(): void {
  const getUnsyncedRecords = useSoloScoreStore((s) => s.getUnsyncedRecords);
  const markSynced = useSoloScoreStore((s) => s.markSynced);
  const { snapshot } = useSessionTokens();
  const token = snapshot.accessToken ?? null;

  useEffect(() => {
    if (!token) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const replay = async (scheduled = false) => {
      const now = Date.now();
      if (gaveUp || inFlight || cancelled) return;
      if (!scheduled && now - lastReplayAt < REPLAY_MIN_INTERVAL_MS) return;
      if (now < retryNotBefore) return;

      const unsynced = getUnsyncedRecords().slice(0, REPLAY_LIMIT);
      if (unsynced.length === 0) return;
      lastReplayAt = now;
      inFlight = true;

      try {
        const res = await soloScoresApi.syncScores(unsynced, { token });
        // Duplicates are already stored server side, so they are done too.
        if (res.synced + res.duplicates > 0) {
          markSynced(unsynced.map((r) => r.sessionId));
        }
        failedAttempts = 0;
        retryNotBefore = 0;
        // Drain the rest of a large backlog, one batch per interval.
        if (!cancelled && getUnsyncedRecords().length > 0) {
          timer = setTimeout(() => void replay(true), REPLAY_MIN_INTERVAL_MS);
        }
      } catch (error) {
        if (classifySoloSyncError(error) === 'permanent') {
          gaveUp = true;
        } else {
          failedAttempts += 1;
          if (failedAttempts >= SOLO_SYNC_MAX_ATTEMPTS) {
            gaveUp = true;
          } else {
            const delay = soloSyncBackoffMs(failedAttempts);
            retryNotBefore = Date.now() + delay;
            if (!cancelled) {
              timer = setTimeout(() => void replay(true), delay);
            }
          }
        }
      } finally {
        inFlight = false;
      }
    };

    const onOnline = () => void replay();
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      void replay();
    }
    window.addEventListener('online', onOnline);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      window.removeEventListener('online', onOnline);
    };
  }, [token, getUnsyncedRecords, markSynced]);
}
