'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BirthYearMonth } from '../api';
import {
  evaluateBirthInput,
  parseBirthInput,
  type BirthInputState,
} from '../lib/age';
import {
  EMPTY_BIRTH_INPUT,
  type BirthInputValue,
} from '../ui/BirthMonthYearFields';
import { useAgePolicy } from './useAgePolicy';

const BLOCK_KEY = 'arc_age_gate_blocked_until';
const BLOCK_MS = 24 * 60 * 60 * 1000;

function readBlocked(): boolean {
  try {
    const until = Number(window.localStorage.getItem(BLOCK_KEY));
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
}

export interface RegisterAge {
  value: BirthInputValue;
  setValue: (value: BirthInputValue) => void;
  dob: BirthYearMonth | null;
  state: BirthInputState;
  minimumAge: number;
  /** An under-minimum answer was submitted on this device recently. */
  blocked: boolean;
  /** Record an under-minimum submit so the form cannot simply be retried. */
  markBlocked: () => void;
  reset: () => void;
}

/** Birth month/year state for the sign-up form. */
export function useRegisterAge(): RegisterAge {
  const { minimumAge } = useAgePolicy();
  const [value, setValue] = useState<BirthInputValue>(EMPTY_BIRTH_INPUT);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    // localStorage is only readable after mount.
    const id = window.setTimeout(() => setBlocked(readBlocked()), 0);
    return () => window.clearTimeout(id);
  }, []);

  const dob = useMemo(
    () => parseBirthInput(value.year, value.month),
    [value.year, value.month],
  );
  const state = evaluateBirthInput(dob, minimumAge);

  const markBlocked = useCallback(() => {
    try {
      window.localStorage.setItem(BLOCK_KEY, String(Date.now() + BLOCK_MS));
    } catch {
      // Storage unavailable: the backend still rejects the sign-up.
    }
    setBlocked(true);
  }, []);

  const reset = useCallback(() => setValue(EMPTY_BIRTH_INPUT), []);

  return {
    value,
    setValue,
    dob,
    state,
    minimumAge,
    blocked,
    markBlocked,
    reset,
  };
}
