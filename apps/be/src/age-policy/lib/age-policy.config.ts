import type {
  AgePolicyConfig,
  AgePolicyMode,
  MinorChatMode,
  UndeclaredPolicy,
} from './age-policy.types';

/**
 * EU member states, EEA (IS, LI, NO) and the UK. GDPR Art. 8 lets each
 * state pick 13 to 16; we default all of them to the most conservative
 * value (16). Override per country with AGE_CONSENT_AGE_OVERRIDES.
 */
export const EU_EEA_UK_COUNTRIES = [
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
  'IS',
  'LI',
  'NO',
  'GB',
] as const;

/** COPPA: no account below 13 without verified parental consent. */
export const COPPA_FLOOR = 13;
const EU_DEFAULT_CONSENT_AGE = 16;
const MAX_AGE = 21;

export type EnvGetter = (key: string) => string | undefined;

function readInt(
  get: EnvGetter,
  key: string,
  fallback: number,
  min: number,
  max: number,
): number {
  const raw = get(key)?.trim();
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(Math.max(n, min), max);
}

function readEnum<T extends string>(
  get: EnvGetter,
  key: string,
  allowed: readonly T[],
  fallback: T,
): T {
  const raw = get(key)?.trim().toLowerCase();
  return (allowed as readonly string[]).includes(raw ?? '')
    ? (raw as T)
    : fallback;
}

function readBool(get: EnvGetter, key: string, fallback: boolean): boolean {
  const raw = get(key)?.trim().toLowerCase();
  if (raw === 'true' || raw === '1') return true;
  if (raw === 'false' || raw === '0') return false;
  return fallback;
}

/**
 * Parse "FR:15,AT:14,US:13" into a map. Invalid entries are ignored and
 * values are clamped to 13-16, the GDPR Art. 8 range.
 */
export function parseConsentOverrides(
  raw: string | undefined,
): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw) return out;
  for (const part of raw.split(',')) {
    const [code, age] = part.split(':').map((s) => s.trim());
    if (!code || !/^[a-z]{2}$/i.test(code) || !age) continue;
    const n = Number.parseInt(age, 10);
    if (!Number.isFinite(n)) continue;
    out[code.toUpperCase()] = Math.min(
      Math.max(n, COPPA_FLOOR),
      EU_DEFAULT_CONSENT_AGE,
    );
  }
  return out;
}

/**
 * Build the age policy from environment variables. Every value has a
 * conservative default matching the published 18+ policy:
 *
 * - AGE_POLICY_MODE: adults_only (default) | teen_mode
 * - AGE_ADULT_AGE: 18 (min 18)
 * - AGE_TEEN_MINIMUM_AGE: 13 (never below the COPPA floor)
 * - AGE_DEFAULT_CONSENT_AGE: 13 (countries not otherwise listed)
 * - AGE_UNKNOWN_COUNTRY_CONSENT_AGE: 16
 * - AGE_CONSENT_AGE_OVERRIDES: "FR:15,AT:14" (EU/EEA/UK default 16)
 * - AGE_PURCHASE_MIN_AGE / AGE_CRYPTO_MIN_AGE /
 *   AGE_PRIZE_TOURNAMENT_MIN_AGE: 18 (never below 18 for crypto)
 * - AGE_MINOR_CHAT_MODE: friends (default) | off
 * - AGE_MINOR_PUBLIC_CHAT: false (consent age to 17 chat with strangers)
 * - AGE_UNDECLARED_POLICY: restricted (default) | allow
 * - AGE_REQUIRE_AT_REGISTRATION: false (web/mobile always ask; when false
 *   an omitted birth date leaves the account undeclared and restricted)
 * - AGE_GUEST_CONFIRMATION_TTL_DAYS: 30
 */
export function buildAgePolicyConfig(get: EnvGetter): AgePolicyConfig {
  const mode = readEnum<AgePolicyMode>(
    get,
    'AGE_POLICY_MODE',
    ['adults_only', 'teen_mode'],
    'adults_only',
  );
  const adultAge = readInt(get, 'AGE_ADULT_AGE', 18, 18, MAX_AGE);
  const teenMinimumAge = readInt(
    get,
    'AGE_TEEN_MINIMUM_AGE',
    COPPA_FLOOR,
    COPPA_FLOOR,
    adultAge,
  );

  const consentAgeByCountry: Record<string, number> = {};
  for (const code of EU_EEA_UK_COUNTRIES) {
    consentAgeByCountry[code] = EU_DEFAULT_CONSENT_AGE;
  }
  Object.assign(
    consentAgeByCountry,
    parseConsentOverrides(get('AGE_CONSENT_AGE_OVERRIDES')),
  );

  return {
    mode,
    adultAge,
    teenMinimumAge,
    defaultConsentAge: readInt(
      get,
      'AGE_DEFAULT_CONSENT_AGE',
      COPPA_FLOOR,
      COPPA_FLOOR,
      EU_DEFAULT_CONSENT_AGE,
    ),
    unknownCountryConsentAge: readInt(
      get,
      'AGE_UNKNOWN_COUNTRY_CONSENT_AGE',
      EU_DEFAULT_CONSENT_AGE,
      COPPA_FLOOR,
      EU_DEFAULT_CONSENT_AGE,
    ),
    consentAgeByCountry,
    purchaseMinAge: readInt(
      get,
      'AGE_PURCHASE_MIN_AGE',
      adultAge,
      teenMinimumAge,
      MAX_AGE,
    ),
    cryptoMinAge: readInt(get, 'AGE_CRYPTO_MIN_AGE', adultAge, 18, MAX_AGE),
    prizeTournamentMinAge: readInt(
      get,
      'AGE_PRIZE_TOURNAMENT_MIN_AGE',
      adultAge,
      18,
      MAX_AGE,
    ),
    minorChatMode: readEnum<MinorChatMode>(
      get,
      'AGE_MINOR_CHAT_MODE',
      ['friends', 'off'],
      'friends',
    ),
    minorPublicChat: readBool(get, 'AGE_MINOR_PUBLIC_CHAT', false),
    undeclaredPolicy: readEnum<UndeclaredPolicy>(
      get,
      'AGE_UNDECLARED_POLICY',
      ['restricted', 'allow'],
      'restricted',
    ),
    // Default false so already-shipped mobile builds can still sign up:
    // such accounts are `undeclared` (restricted) and get the prompt.
    requireAtRegistration: readBool(get, 'AGE_REQUIRE_AT_REGISTRATION', false),
    guestConfirmationTtlDays: readInt(
      get,
      'AGE_GUEST_CONFIRMATION_TTL_DAYS',
      30,
      1,
      365,
    ),
  };
}

/** Minimum age for an account (and a guest) under the active mode. */
export function minimumAgeFor(config: AgePolicyConfig): number {
  return config.mode === 'adults_only'
    ? config.adultAge
    : config.teenMinimumAge;
}
