'use client';

import { useEffect, useState } from 'react';

/**
 * Whole seconds between `startedAt` and `now`, never negative.
 * A start in the future (clock skew, stale `now`) reads as 0.
 */
export function elapsedSeconds(now: number, startedAt: number | null): number {
  if (startedAt == null || !Number.isFinite(startedAt)) return 0;
  const diff = Math.floor((now - startedAt) / 1000);
  return diff > 0 ? diff : 0;
}

/** Format seconds as m:ss (e.g. 0:00, 1:05, 12:30). Negative input clamps to 0. */
export function formatElapsed(totalSeconds: number): string {
  const s = totalSeconds > 0 ? Math.floor(totalSeconds) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * Convert a server-provided timestamp into the local clock using the offset
 * measured when it was received: `serverNow - Date.now()`.
 */
export function toLocalTime(
  serverTime: number,
  serverOffsetMs: number,
): number {
  return serverTime - serverOffsetMs;
}

/**
 * Seconds elapsed since `startedAt` (a local Date.now() value), counting up
 * from 0. Re-derived from the wall clock on every tick, so it never drifts
 * after tab sleep, and is refreshed immediately on focus / visibility /
 * pageshow (minimize/restore, bfcache) and whenever `startedAt` changes.
 * Never negative.
 */
export function useElapsedSeconds(startedAt: number | null): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (startedAt == null) return;
    const refresh = () => setNow(Date.now());
    refresh();
    const id = window.setInterval(refresh, 1000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    window.addEventListener('online', refresh);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('online', refresh);
    };
  }, [startedAt]);

  // `now` may be stale for the first render after startedAt changes; the
  // clamp keeps that frame at 0:00 instead of negative.
  return elapsedSeconds(now, startedAt);
}
