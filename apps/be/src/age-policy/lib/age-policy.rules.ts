import { minimumAgeFor } from './age-policy.config';
import type {
  AgeBand,
  AgeCapabilities,
  AgePolicyConfig,
  BirthYearMonth,
  ChatScope,
} from './age-policy.types';

const OLDEST_PLAUSIBLE_AGE = 120;

/**
 * Lower-bound age from a birth year and month. In the birth month itself
 * we cannot know whether the birthday has passed, so we count it as not
 * yet reached (conservative: never over-estimates age).
 */
export function computeAge(dob: BirthYearMonth, now: Date): number {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;
  let age = year - dob.birthYear;
  if (month <= dob.birthMonth) age -= 1;
  return age;
}

/** Valid month, not in the future, not absurdly old. */
export function isPlausibleBirth(dob: BirthYearMonth, now: Date): boolean {
  if (!Number.isInteger(dob.birthYear) || !Number.isInteger(dob.birthMonth)) {
    return false;
  }
  if (dob.birthMonth < 1 || dob.birthMonth > 12) return false;
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;
  if (dob.birthYear > year) return false;
  if (dob.birthYear === year && dob.birthMonth > month) return false;
  return year - dob.birthYear <= OLDEST_PLAUSIBLE_AGE;
}

/** Digital-consent age for a country (ISO alpha-2, any case). */
export function consentAgeFor(
  config: AgePolicyConfig,
  countryCode: string | null | undefined,
): number {
  if (!countryCode) return config.unknownCountryConsentAge;
  return (
    config.consentAgeByCountry[countryCode.toUpperCase()] ??
    config.defaultConsentAge
  );
}

export function bandForAge(
  config: AgePolicyConfig,
  age: number,
  countryCode: string | null | undefined,
): AgeBand {
  if (age < minimumAgeFor(config)) return 'under_minimum';
  if (age >= config.adultAge) return 'adult';
  // Only reachable in teen mode (adults_only minimum == adultAge).
  if (age < consentAgeFor(config, countryCode)) return 'minor_restricted';
  return 'minor';
}

function none(): AgeCapabilities {
  return {
    account: false,
    chat_public: false,
    chat_friends: false,
    public_profile: false,
    public_activity: false,
    purchases: false,
    crypto: false,
    prize_tournaments: false,
    marketing: false,
  };
}

function all(): AgeCapabilities {
  return {
    account: true,
    chat_public: true,
    chat_friends: true,
    public_profile: true,
    public_activity: true,
    purchases: true,
    crypto: true,
    prize_tournaments: true,
    marketing: true,
  };
}

/**
 * Capabilities for a band. `age` is required for the per-feature age
 * thresholds (purchases, crypto, prize tournaments) inside the minor
 * bands; adults always pass them.
 */
export function capabilitiesFor(
  config: AgePolicyConfig,
  band: AgeBand,
  age: number | null,
): AgeCapabilities {
  switch (band) {
    case 'adult':
      return all();
    case 'under_minimum':
      return none();
    case 'undeclared':
      if (config.undeclaredPolicy === 'allow') return all();
      // Restricted until the user answers the age prompt: the account
      // works (so the prompt can be shown) but nothing risky does.
      return { ...none(), account: true, chat_friends: true };
    case 'minor_restricted':
      // UK AADC / GDPR-K: high privacy by default, no commerce, no
      // marketing, chat limited to friends or off.
      return {
        ...none(),
        account: true,
        chat_friends: config.minorChatMode === 'friends',
      };
    case 'minor': {
      const a = age ?? 0;
      return {
        ...none(),
        account: true,
        chat_friends: true,
        // UK AADC covers all under-18s: strangers' chat stays off unless
        // the owner opts in (AGE_MINOR_PUBLIC_CHAT).
        chat_public: config.minorPublicChat,
        purchases: a >= config.purchaseMinAge,
        crypto: a >= config.cryptoMinAge,
        prize_tournaments: a >= config.prizeTournamentMinAge,
      };
    }
  }
}

export function chatScopeFor(caps: AgeCapabilities): ChatScope {
  if (caps.chat_public) return 'all';
  if (caps.chat_friends) return 'friends';
  return 'none';
}
