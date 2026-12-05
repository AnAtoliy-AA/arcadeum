'use client';

import { useEffect, useState } from 'react';
import { fetchAgePolicy, type AgePolicyPublicConfig } from '../api';
import { DEFAULT_MINIMUM_AGE } from '../lib/age';

const FALLBACK: AgePolicyPublicConfig = {
  mode: 'adults_only',
  minimumAge: DEFAULT_MINIMUM_AGE,
  requireAtRegistration: false,
};

// One request per page load; pages such as /auth have no React Query
// provider, so this hook keeps its own tiny cache.
let cached: AgePolicyPublicConfig | null = null;
let inFlight: Promise<AgePolicyPublicConfig> | null = null;

function loadPolicy(): Promise<AgePolicyPublicConfig> {
  if (cached) return Promise.resolve(cached);
  inFlight ??= fetchAgePolicy()
    .then((policy) => {
      cached = policy;
      return policy;
    })
    .catch(() => {
      inFlight = null;
      return FALLBACK;
    });
  return inFlight;
}

/** Public age policy (minimum age) with a conservative 18+ fallback. */
export function useAgePolicy(): AgePolicyPublicConfig {
  const [policy, setPolicy] = useState<AgePolicyPublicConfig>(
    cached ?? FALLBACK,
  );
  useEffect(() => {
    let active = true;
    void loadPolicy().then((p) => {
      if (active) setPolicy(p);
    });
    return () => {
      active = false;
    };
  }, []);
  return policy;
}

/** Test helper: forget the cached policy. */
export function resetAgePolicyCache(): void {
  cached = null;
  inFlight = null;
}
