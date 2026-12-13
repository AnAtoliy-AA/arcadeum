'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  confirmGuestAge,
  fetchGuestAgeStatus,
  type BirthYearMonth,
  type GuestAgeStatus,
} from '../api';
import { useAgeStatusStore } from './ageStatusStore';

export type ChatAgeGateState =
  'allowed' | 'loading' | 'needs_confirmation' | 'blocked';

export interface ChatAgeGate {
  state: ChatAgeGateState;
  submitting: boolean;
  submitFailed: boolean;
  confirm: (dob: BirthYearMonth) => Promise<void>;
}

/**
 * Whether the current viewer may post in public (room) chat.
 * - Signed-in users: the age status capability `chat_public` (the
 *   one-time prompt handles undeclared accounts).
 * - Guests: a lightweight month/year confirmation stored server side.
 * The backend enforces the same rule; this only shapes the UI.
 */
export function useChatAgeGate(isAuthenticated: boolean): ChatAgeGate {
  const userStatus = useAgeStatusStore((s) => s.status);
  const [guest, setGuest] = useState<GuestAgeStatus | null>(null);
  const [guestLoading, setGuestLoading] = useState(!isAuthenticated);
  const [submitting, setSubmitting] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);

  useEffect(() => {
    if (isAuthenticated) return;
    let cancelled = false;
    fetchGuestAgeStatus()
      .then((s) => {
        if (!cancelled) setGuest(s);
      })
      .catch(() => {
        if (!cancelled) setGuest(null);
      })
      .finally(() => {
        if (!cancelled) setGuestLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const confirm = useCallback(async (dob: BirthYearMonth) => {
    setSubmitting(true);
    setSubmitFailed(false);
    try {
      setGuest(await confirmGuestAge(dob));
    } catch {
      setSubmitFailed(true);
    } finally {
      setSubmitting(false);
    }
  }, []);

  let state: ChatAgeGateState;
  if (isAuthenticated) {
    // Unknown status (still loading or failed): let the backend decide.
    state =
      userStatus && !userStatus.capabilities.chat_public && userStatus.declared
        ? 'blocked'
        : 'allowed';
  } else if (guestLoading) {
    state = 'loading';
  } else if (!guest || !guest.confirmed) {
    state = 'needs_confirmation';
  } else {
    state = guest.capabilities.chat_public ? 'allowed' : 'blocked';
  }

  return { state, submitting, submitFailed, confirm };
}
