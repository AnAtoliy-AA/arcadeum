'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  accountDeletionApi,
  type AccountDeletionStatus,
  type RequestAccountDeletionPayload,
} from '../api/accountDeletionApi';
import { deletionErrorCode, type DeletionErrorCode } from '../lib/errorCode';

export type DeletionLoadState = 'idle' | 'loading' | 'ready' | 'error';

export interface UseAccountDeletionResult {
  loadState: DeletionLoadState;
  status: AccountDeletionStatus | null;
  submitting: boolean;
  submitError: DeletionErrorCode | 'generic' | null;
  reload: () => void;
  /** Resolves to the new status, or null when the request failed. */
  request: (
    payload: RequestAccountDeletionPayload,
  ) => Promise<AccountDeletionStatus | null>;
  cancel: () => Promise<boolean>;
}

/** Result of the last load, tagged with the token + reload round it is for. */
interface LoadResult {
  key: string;
  status: AccountDeletionStatus | null;
  failed: boolean;
}

/** Loads and mutates the signed-in user's account deletion request. */
export function useAccountDeletion(
  token: string | null | undefined,
): UseAccountDeletionResult {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<
    DeletionErrorCode | 'generic' | null
  >(null);

  const key = token ? `${token}:${reloadKey}` : '';

  useEffect(() => {
    if (!token) return;
    let active = true;
    accountDeletionApi
      .getStatus(token)
      .then((status) => {
        if (active) setResult({ key, status, failed: false });
      })
      .catch(() => {
        if (active) setResult({ key, status: null, failed: true });
      });
    return () => {
      active = false;
    };
  }, [token, key]);

  // Loading is derived: a result for an older token/round does not count.
  const current = result?.key === key ? result : null;
  let loadState: DeletionLoadState = 'idle';
  if (token) {
    if (!current) loadState = 'loading';
    else loadState = current.failed ? 'error' : 'ready';
  }

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const request = useCallback(
    async (payload: RequestAccountDeletionPayload) => {
      if (!token) return null;
      setSubmitting(true);
      setSubmitError(null);
      try {
        const next = await accountDeletionApi.request(payload, token);
        setResult({ key, status: next, failed: false });
        return next;
      } catch (err) {
        setSubmitError(deletionErrorCode(err));
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [token, key],
  );

  const cancel = useCallback(async () => {
    if (!token) return false;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const next = await accountDeletionApi.cancel(token);
      setResult({ key, status: next, failed: false });
      return true;
    } catch (err) {
      setSubmitError(deletionErrorCode(err));
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [token, key]);

  return {
    loadState,
    status: current?.status ?? null,
    submitting,
    submitError,
    reload,
    request,
    cancel,
  };
}
