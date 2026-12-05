import { useQuery } from '@tanstack/react-query';
import { resolveApiUrl } from '@/lib/apiBase';
import { fetchWithRefresh } from '@/lib/fetchWithRefresh';
import type { SessionTokensSnapshot } from '@/stores/sessionTokens';
import type { BirthYearMonth } from '../lib/age';

/** Mirrors apps/be/src/age-policy/lib/age-policy.types.ts (AgeStatus). */
export type AgeBand =
  'undeclared' | 'under_minimum' | 'minor_restricted' | 'minor' | 'adult';

export interface AgeStatus {
  mode: 'adults_only' | 'teen_mode';
  declared: boolean;
  band: AgeBand;
  minimumAge: number;
  capabilities: Record<string, boolean>;
  chatScope: 'all' | 'friends' | 'none';
}

interface Auth {
  accessToken: string | null;
  refreshTokens: () => Promise<SessionTokensSnapshot>;
}

export async function fetchAgeStatus(auth: Auth): Promise<AgeStatus> {
  const res = await fetchWithRefresh(
    resolveApiUrl('/age/status'),
    { method: 'GET' },
    { ...auth, suppressErrorToast: true },
  );
  if (!res.ok) throw new Error(`age status ${res.status}`);
  return res.json() as Promise<AgeStatus>;
}

export async function declareAge(
  auth: Auth,
  dob: BirthYearMonth,
): Promise<AgeStatus> {
  const res = await fetchWithRefresh(
    resolveApiUrl('/age/declaration'),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dob),
    },
    { ...auth, suppressErrorToast: true },
  );
  if (!res.ok) throw new Error(`age declaration ${res.status}`);
  return res.json() as Promise<AgeStatus>;
}

/** Published 18+ policy, used when /age/policy cannot be reached. */
export const DEFAULT_MINIMUM_AGE = 18;

/** Minimum account age from the backend age policy (single source). */
export function useMinimumAge(): number {
  const { data } = useQuery({
    queryKey: ['age-policy'],
    queryFn: async () => {
      const res = await fetch(resolveApiUrl('/age/policy'));
      if (!res.ok) throw new Error(`age policy ${res.status}`);
      return res.json() as Promise<{ minimumAge: number }>;
    },
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
  return data?.minimumAge ?? DEFAULT_MINIMUM_AGE;
}
