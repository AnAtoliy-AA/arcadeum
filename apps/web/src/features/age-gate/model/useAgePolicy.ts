'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchAgePolicy, type AgePolicyPublicConfig } from '../api';
import { DEFAULT_MINIMUM_AGE } from '../lib/age';

const FALLBACK: AgePolicyPublicConfig = {
  mode: 'adults_only',
  minimumAge: DEFAULT_MINIMUM_AGE,
  requireAtRegistration: false,
};

/** Public age policy (minimum age) with a conservative 18+ fallback. */
export function useAgePolicy(): AgePolicyPublicConfig {
  const { data } = useQuery({
    queryKey: ['age-policy'],
    queryFn: fetchAgePolicy,
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
  return data ?? FALLBACK;
}
