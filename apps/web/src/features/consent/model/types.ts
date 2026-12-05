// Cookie / tracking consent model. Pure types and constants only, so the
// proxy (edge runtime), server components and the client store can share it.

export const CONSENT_CATEGORIES = [
  'necessary',
  'preferences',
  'analytics',
  'marketing',
] as const;

export type ConsentCategory = (typeof CONSENT_CATEGORIES)[number];

/** Categories the visitor can switch; `necessary` is always on. */
export type OptionalConsentCategory = Exclude<ConsentCategory, 'necessary'>;

export const OPTIONAL_CONSENT_CATEGORIES: readonly OptionalConsentCategory[] = [
  'preferences',
  'analytics',
  'marketing',
];

export type ConsentChoices = Record<OptionalConsentCategory, boolean>;

/** How the visitor arrived at the stored choice. */
export type ConsentMethod = 'accept_all' | 'reject_all' | 'custom';

/**
 * Stored consent record. Bump CONSENT_VERSION whenever the cookie inventory
 * gains a new non-essential purpose: older records are then ignored and the
 * banner asks again.
 */
export type ConsentRecord = {
  v: number;
  /** ISO-8601 timestamp of the decision. */
  ts: string;
  method: ConsentMethod;
  choices: ConsentChoices;
  /** Whether a Global Privacy Control signal was present at decision time. */
  gpc: boolean;
};

export const CONSENT_VERSION = 1;

/** First-party cookie holding the consent record (strictly necessary). */
export const CONSENT_COOKIE_NAME = 'arcadeum_consent';

/** Re-ask after six months, in line with CNIL / EDPB guidance. */
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180;

/**
 * Session cookie the proxy writes with the request's geo country and the
 * Sec-GPC header, so statically rendered pages can apply regional rules.
 */
export const PRIVACY_SIGNALS_COOKIE_NAME = 'arcadeum_privacy_signals';

/**
 * Consent regime for the visitor's region.
 * - `opt-in`: nothing non-essential runs until the visitor agrees (EU/EEA,
 *   UK, Switzerland, Brazil and other consent-first laws; also the default
 *   when the region is unknown).
 * - `opt-out`: analytics may run until the visitor objects (US and other
 *   notice-based regimes). Global Privacy Control still counts as an
 *   objection to analytics and to any sale/sharing (marketing).
 */
export type ConsentRegime = 'opt-in' | 'opt-out';

export type PrivacySignals = {
  /** ISO 3166-1 alpha-2 country, upper case, when known. */
  country: string | null;
  /** First-level subdivision (e.g. US state), when known. */
  region: string | null;
  /** Global Privacy Control signal seen on the request. */
  gpc: boolean;
};
