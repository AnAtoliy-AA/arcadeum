'use client';

import { useCallback, useEffect, useState } from 'react';

export type ResourceLoadState = 'idle' | 'loading' | 'ready' | 'error';

interface LoadResult<T> {
  key: string;
  data: T | null;
  failed: boolean;
}

export interface AuthedResource<T> {
  loadState: ResourceLoadState;
  data: T | null;
  /** Replace the data after a successful mutation. */
  setData: (next: T) => void;
  reload: () => void;
}

/**
 * Loads a per-user resource for the current access token. Loading state is
 * derived from whether the stored result belongs to the current token and
 * reload round, so no state is set synchronously inside the effect.
 */
export function useAuthedResource<T>(
  token: string | null | undefined,
  fetcher: (token: string) => Promise<T>,
): AuthedResource<T> {
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<LoadResult<T> | null>(null);
  const key = token ? `${token}:${round}` : '';

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetcher(token)
      .then((data) => {
        if (active) setResult({ key, data, failed: false });
      })
      .catch(() => {
        if (active) setResult({ key, data: null, failed: true });
      });
    return () => {
      active = false;
    };
  }, [token, key, fetcher]);

  const current = result?.key === key ? result : null;
  let loadState: ResourceLoadState = 'idle';
  if (token) {
    if (!current) loadState = 'loading';
    else loadState = current.failed ? 'error' : 'ready';
  }

  const setData = useCallback(
    (next: T) => setResult({ key, data: next, failed: false }),
    [key],
  );
  const reload = useCallback(() => setRound((r) => r + 1), []);

  return { loadState, data: current?.data ?? null, setData, reload };
}
