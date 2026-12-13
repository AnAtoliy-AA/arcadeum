/**
 * Age policy domain types. Shared by the backend enforcement points
 * (chat, profile, activity feed, purchases, crypto, prize tournaments)
 * and mirrored by the web client in `apps/web/src/features/age-gate`.
 */

/**
 * `adults_only`: the current published policy (Terms section 4): every
 * account and guest must be at least `adultAge` (default 18).
 * `teen_mode`: accounts from `minimumAge` (13, COPPA floor) with
 * restricted capabilities below the local digital-consent age and
 * below `adultAge`. Owner decision D8 switches between them.
 */
export type AgePolicyMode = 'adults_only' | 'teen_mode';

/**
 * - `undeclared`: no date of birth on file yet (existing accounts are
 *   asked once on next sign-in). Treated per `undeclaredPolicy`.
 * - `under_minimum`: below the minimum age; no account, no chat.
 * - `minor_restricted`: teen mode, below the local digital-consent age.
 * - `minor`: teen mode, at or above consent age but below `adultAge`.
 * - `adult`: at or above `adultAge`.
 */
export type AgeBand =
  'undeclared' | 'under_minimum' | 'minor_restricted' | 'minor' | 'adult';

export const AGE_CAPABILITIES = [
  /** Keep using a registered account at all. */
  'account',
  /** Send messages in public/room chat with non-friends. */
  'chat_public',
  /** Send direct messages to accepted friends. */
  'chat_friends',
  /** Profile visible to anyone via the public profile endpoint. */
  'public_profile',
  /** Appear (named) in the public activity feed. */
  'public_activity',
  /** Fiat purchases (gems, shop with real money). */
  'purchases',
  /** ARC token, Solana Pay, wallet withdrawals. */
  'crypto',
  /** Tournaments that pay out prizes or require paid entry. */
  'prize_tournaments',
  /** Marketing emails and promotional pushes. */
  'marketing',
] as const;

export type AgeCapability = (typeof AGE_CAPABILITIES)[number];

export type AgeCapabilities = Record<AgeCapability, boolean>;

/** Who the user may chat with. */
export type ChatScope = 'all' | 'friends' | 'none';

export type MinorChatMode = 'friends' | 'off';

export type UndeclaredPolicy = 'restricted' | 'allow';

export type AgeDeclarationSource =
  'registration' | 'sign_in_prompt' | 'guest' | 'admin';

export interface AgePolicyConfig {
  mode: AgePolicyMode;
  /** Age of majority used for purchases, crypto and adult band. */
  adultAge: number;
  /** Minimum age for an account in teen mode (never below 13). */
  teenMinimumAge: number;
  /** Consent age for countries not listed in `consentAgeByCountry`. */
  defaultConsentAge: number;
  /** Consent age when the country is unknown (most conservative). */
  unknownCountryConsentAge: number;
  /** ISO 3166-1 alpha-2 (upper case) to digital-consent age. */
  consentAgeByCountry: Readonly<Record<string, number>>;
  purchaseMinAge: number;
  cryptoMinAge: number;
  prizeTournamentMinAge: number;
  minorChatMode: MinorChatMode;
  /** Teen mode: allow 'minor' band (consent age to 17) public chat. */
  minorPublicChat: boolean;
  undeclaredPolicy: UndeclaredPolicy;
  /** Require a date of birth on email/password registration. */
  requireAtRegistration: boolean;
  /** Days a guest age confirmation is remembered. */
  guestConfirmationTtlDays: number;
}

export interface BirthYearMonth {
  birthYear: number;
  /** 1-12 */
  birthMonth: number;
}

/** Public view of the caller's own age status (no birth date). */
export interface AgeStatus {
  mode: AgePolicyMode;
  declared: boolean;
  band: AgeBand;
  /** Minimum age for an account under the active mode. */
  minimumAge: number;
  capabilities: AgeCapabilities;
  chatScope: ChatScope;
}

/** Admin view: adds the stored facts behind the band. */
export interface AdminAgeStatus extends AgeStatus {
  userId: string;
  birthYear: number | null;
  birthMonth: number | null;
  /** Lower bound age (birthday month counted as not yet reached). */
  age: number | null;
  declaredAt: string | null;
  source: AgeDeclarationSource | null;
  countryCode: string | null;
  consentAge: number;
}

export interface GuestAgeStatus {
  confirmed: boolean;
  band: AgeBand;
  minimumAge: number;
  capabilities: AgeCapabilities;
  chatScope: ChatScope;
}
