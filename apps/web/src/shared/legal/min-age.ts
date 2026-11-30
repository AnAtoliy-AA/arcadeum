import { apiClient } from '@/shared/lib/api-client';
import { legalConfig } from '@/shared/config/legal-config';

type AgePolicyResponse = { mode: string; minimumAge: number };

/**
 * Minimum account age shown in the legal documents.
 *
 * Source of truth is the backend age policy (MINORS lane, `GET /age/policy`).
 * `NEXT_PUBLIC_MIN_AGE` (default 18) is only the fallback when the API is
 * unreachable, e.g. during a static build.
 */
export async function resolveLegalMinAge(): Promise<number> {
  try {
    const policy = await apiClient.fetch<AgePolicyResponse>('/age/policy', {
      timeout: 3000,
    });
    const age = policy?.minimumAge;
    if (typeof age === 'number' && Number.isInteger(age) && age > 0) {
      return age;
    }
  } catch {
    // Fall through to the configured default.
  }
  return legalConfig.minAge;
}
