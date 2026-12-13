import {
  buildAgePolicyConfig,
  minimumAgeFor,
  parseConsentOverrides,
} from './age-policy.config';
import {
  bandForAge,
  capabilitiesFor,
  chatScopeFor,
  computeAge,
  consentAgeFor,
  isPlausibleBirth,
} from './age-policy.rules';

const env =
  (vars: Record<string, string>) =>
  (key: string): string | undefined =>
    vars[key];

const NOW = new Date(Date.UTC(2026, 5, 15)); // 15 June 2026

describe('age policy config', () => {
  it('defaults to the published 18+ policy', () => {
    const c = buildAgePolicyConfig(env({}));
    expect(c.mode).toBe('adults_only');
    expect(c.adultAge).toBe(18);
    expect(minimumAgeFor(c)).toBe(18);
    expect(c.undeclaredPolicy).toBe('restricted');
    expect(c.requireAtRegistration).toBe(false);
    expect(c.minorChatMode).toBe('friends');
    expect(c.minorPublicChat).toBe(false);
  });

  it('teen mode uses 13 and never goes below the COPPA floor', () => {
    const c = buildAgePolicyConfig(
      env({ AGE_POLICY_MODE: 'teen_mode', AGE_TEEN_MINIMUM_AGE: '9' }),
    );
    expect(minimumAgeFor(c)).toBe(13);
  });

  it('clamps crypto and adult age to at least 18', () => {
    const c = buildAgePolicyConfig(
      env({ AGE_ADULT_AGE: '16', AGE_CRYPTO_MIN_AGE: '14' }),
    );
    expect(c.adultAge).toBe(18);
    expect(c.cryptoMinAge).toBe(18);
  });

  it('ignores unknown enum values', () => {
    const c = buildAgePolicyConfig(
      env({ AGE_POLICY_MODE: 'kids', AGE_UNDECLARED_POLICY: 'whatever' }),
    );
    expect(c.mode).toBe('adults_only');
    expect(c.undeclaredPolicy).toBe('restricted');
  });

  it('EU/EEA/UK default to 16, overrides win and are clamped to 13-16', () => {
    const c = buildAgePolicyConfig(
      env({ AGE_CONSENT_AGE_OVERRIDES: 'fr:15, AT:14,US:20,bad,XX:' }),
    );
    expect(consentAgeFor(c, 'de')).toBe(16);
    expect(consentAgeFor(c, 'GB')).toBe(16);
    expect(consentAgeFor(c, 'fr')).toBe(15);
    expect(consentAgeFor(c, 'AT')).toBe(14);
    expect(consentAgeFor(c, 'US')).toBe(16);
    expect(consentAgeFor(c, 'BR')).toBe(13);
    expect(consentAgeFor(c, null)).toBe(16);
  });

  it('parseConsentOverrides handles empty input', () => {
    expect(parseConsentOverrides(undefined)).toEqual({});
    expect(parseConsentOverrides('')).toEqual({});
  });
});

describe('computeAge / isPlausibleBirth', () => {
  it('counts the birth month as birthday not yet reached', () => {
    expect(computeAge({ birthYear: 2008, birthMonth: 5 }, NOW)).toBe(18);
    expect(computeAge({ birthYear: 2008, birthMonth: 6 }, NOW)).toBe(17);
    expect(computeAge({ birthYear: 2008, birthMonth: 7 }, NOW)).toBe(17);
  });

  it('rejects future, invalid and absurd dates', () => {
    expect(isPlausibleBirth({ birthYear: 2026, birthMonth: 7 }, NOW)).toBe(
      false,
    );
    expect(isPlausibleBirth({ birthYear: 2027, birthMonth: 1 }, NOW)).toBe(
      false,
    );
    expect(isPlausibleBirth({ birthYear: 2000, birthMonth: 13 }, NOW)).toBe(
      false,
    );
    expect(isPlausibleBirth({ birthYear: 1890, birthMonth: 1 }, NOW)).toBe(
      false,
    );
    expect(isPlausibleBirth({ birthYear: 1990, birthMonth: 2 }, NOW)).toBe(
      true,
    );
  });
});

describe('bands and capabilities', () => {
  const adultsOnly = buildAgePolicyConfig(env({}));
  const teen = buildAgePolicyConfig(env({ AGE_POLICY_MODE: 'teen_mode' }));

  it('adults_only: under 18 is under_minimum with no capabilities', () => {
    expect(bandForAge(adultsOnly, 17, 'US')).toBe('under_minimum');
    expect(bandForAge(adultsOnly, 18, 'US')).toBe('adult');
    const caps = capabilitiesFor(adultsOnly, 'under_minimum', 17);
    expect(Object.values(caps).every((v) => !v)).toBe(true);
  });

  it('teen mode: bands follow the local consent age', () => {
    expect(bandForAge(teen, 12, 'US')).toBe('under_minimum');
    expect(bandForAge(teen, 13, 'US')).toBe('minor');
    expect(bandForAge(teen, 15, 'DE')).toBe('minor_restricted');
    expect(bandForAge(teen, 16, 'DE')).toBe('minor');
    expect(bandForAge(teen, 15, null)).toBe('minor_restricted');
  });

  it('minor_restricted: private, friends chat only, no commerce', () => {
    const caps = capabilitiesFor(teen, 'minor_restricted', 14);
    expect(caps).toMatchObject({
      account: true,
      chat_public: false,
      chat_friends: true,
      public_profile: false,
      public_activity: false,
      purchases: false,
      crypto: false,
      prize_tournaments: false,
      marketing: false,
    });
    expect(chatScopeFor(caps)).toBe('friends');
  });

  it('minor_restricted with chat off has no chat', () => {
    const off = buildAgePolicyConfig(
      env({ AGE_POLICY_MODE: 'teen_mode', AGE_MINOR_CHAT_MODE: 'off' }),
    );
    expect(chatScopeFor(capabilitiesFor(off, 'minor_restricted', 14))).toBe(
      'none',
    );
  });

  it('minor: per-feature thresholds keep crypto and prizes 18+', () => {
    const cfg = buildAgePolicyConfig(
      env({ AGE_POLICY_MODE: 'teen_mode', AGE_PURCHASE_MIN_AGE: '16' }),
    );
    const caps = capabilitiesFor(cfg, 'minor', 17);
    expect(caps.purchases).toBe(true);
    expect(caps.crypto).toBe(false);
    expect(caps.prize_tournaments).toBe(false);
    expect(caps.public_profile).toBe(false);
    expect(caps.marketing).toBe(false);
  });

  it('undeclared is restricted by default and open with allow', () => {
    const r = capabilitiesFor(adultsOnly, 'undeclared', null);
    expect(r.account).toBe(true);
    expect(r.purchases).toBe(false);
    expect(r.chat_public).toBe(false);
    const allow = buildAgePolicyConfig(env({ AGE_UNDECLARED_POLICY: 'allow' }));
    expect(capabilitiesFor(allow, 'undeclared', null).purchases).toBe(true);
  });

  it('adults get everything', () => {
    const caps = capabilitiesFor(adultsOnly, 'adult', 30);
    expect(Object.values(caps).every(Boolean)).toBe(true);
    expect(chatScopeFor(caps)).toBe('all');
  });
});
