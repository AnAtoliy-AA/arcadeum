'use client';

import { useEffect, useState } from 'react';

export const AUTO_START_STORAGE_KEY = 'arcadeum:td:auto-start';
export const AUTO_START_SECONDS = 5;

export function readAutoStart(): boolean {
  try {
    return window.localStorage.getItem(AUTO_START_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

interface Options {
  /** The player asked for waves to start by themselves. */
  enabled: boolean;
  /** It is the player's turn to start the wave and nothing blocks it. */
  ready: boolean;
  /** Changes whenever the player does something, which restarts the countdown. */
  activityKey: string;
  onStart: () => void;
}

/**
 * Optional auto-start: a few seconds after a wave has been cleared the next
 * one starts by itself. Any build, upgrade or sale restarts the countdown.
 * Returns the seconds left, or null when no countdown is running.
 */
export function useAutoStart({
  enabled,
  ready,
  activityKey,
  onStart,
}: Options): number | null {
  const [left, setLeft] = useState<number | null>(null);
  const active = enabled && ready;

  useEffect(() => {
    if (!active) return;
    let remaining = AUTO_START_SECONDS;
    const id = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(id);
        setLeft(null);
        onStart();
        return;
      }
      setLeft(remaining);
    }, 1000);
    const first = window.setTimeout(() => setLeft(AUTO_START_SECONDS), 0);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(first);
      setLeft(null);
    };
    // `activityKey` restarts the countdown on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, activityKey]);

  return active ? left : null;
}
