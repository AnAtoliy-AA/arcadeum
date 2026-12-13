import 'server-only';
import { apiClient } from '@/shared/lib/api-client';
import type { AgePolicyPublicConfig } from '../api';
import { DEFAULT_MINIMUM_AGE } from '../lib/age';

/**
 * Server Components: the active age policy (single source of truth is
 * the backend AGE_POLICY_MODE config). Falls back to the published 18+
 * rule when the API is unreachable.
 */
export async function getAgePolicy(): Promise<AgePolicyPublicConfig> {
  try {
    return await apiClient.get<AgePolicyPublicConfig>('/age/policy');
  } catch {
    return {
      mode: 'adults_only',
      minimumAge: DEFAULT_MINIMUM_AGE,
      requireAtRegistration: false,
    };
  }
}
