import { apiClient } from '@/shared/lib/api-client';

/** Mirrors apps/be/src/age-policy/lib/age-policy.types.ts */
export type AgePolicyMode = 'adults_only' | 'teen_mode';

export type AgeBand =
  'undeclared' | 'under_minimum' | 'minor_restricted' | 'minor' | 'adult';

export type AgeCapability =
  | 'account'
  | 'chat_public'
  | 'chat_friends'
  | 'public_profile'
  | 'public_activity'
  | 'purchases'
  | 'crypto'
  | 'prize_tournaments'
  | 'marketing';

export type ChatScope = 'all' | 'friends' | 'none';

export type AgeDeclarationSource =
  'registration' | 'sign_in_prompt' | 'guest' | 'admin';

export interface AgePolicyPublicConfig {
  mode: AgePolicyMode;
  minimumAge: number;
  requireAtRegistration: boolean;
}

export interface AgeStatus {
  mode: AgePolicyMode;
  declared: boolean;
  band: AgeBand;
  minimumAge: number;
  capabilities: Record<AgeCapability, boolean>;
  chatScope: ChatScope;
}

export interface GuestAgeStatus {
  confirmed: boolean;
  band: AgeBand;
  minimumAge: number;
  capabilities: Record<AgeCapability, boolean>;
  chatScope: ChatScope;
}

export interface AdminAgeStatus extends AgeStatus {
  userId: string;
  birthYear: number | null;
  birthMonth: number | null;
  age: number | null;
  declaredAt: string | null;
  source: AgeDeclarationSource | null;
  countryCode: string | null;
  consentAge: number;
}

export interface BirthYearMonth {
  birthYear: number;
  birthMonth: number;
}

export function fetchAgePolicy(): Promise<AgePolicyPublicConfig> {
  return apiClient.get<AgePolicyPublicConfig>('/age/policy');
}

export function fetchAgeStatus(): Promise<AgeStatus> {
  return apiClient.get<AgeStatus>('/age/status', { cache: 'no-store' });
}

export function declareAge(dob: BirthYearMonth): Promise<AgeStatus> {
  return apiClient.post<AgeStatus>('/age/declaration', dob);
}

export function fetchGuestAgeStatus(): Promise<GuestAgeStatus> {
  return apiClient.get<GuestAgeStatus>('/age/guest', { cache: 'no-store' });
}

export function confirmGuestAge(dob: BirthYearMonth): Promise<GuestAgeStatus> {
  return apiClient.post<GuestAgeStatus>('/age/guest', dob);
}

export function fetchAdminAgeStatus(userId: string): Promise<AdminAgeStatus> {
  return apiClient.get<AdminAgeStatus>(
    `/admin/users/${encodeURIComponent(userId)}/age`,
    { cache: 'no-store' },
  );
}

export function resetAdminAgeStatus(userId: string): Promise<AdminAgeStatus> {
  return apiClient.delete<AdminAgeStatus>(
    `/admin/users/${encodeURIComponent(userId)}/age`,
  );
}
