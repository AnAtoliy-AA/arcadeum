import { describe, expect, it } from 'vitest';
import {
  decodePrivacySignals,
  encodePrivacySignals,
  isGpcHeader,
  normalizeCountry,
  regimeForCountry,
  signalsFromRequest,
} from './region';

const headers = (values: Record<string, string>) => ({
  get: (name: string) => values[name.toLowerCase()] ?? null,
});

describe('regimeForCountry', () => {
  it.each(['DE', 'FR', 'NO', 'GB', 'CH', 'BR', 'CA', 'RU', 'BY'])(
    '%s is opt-in',
    (country) => expect(regimeForCountry(country)).toBe('opt-in'),
  );

  it.each(['US', 'AU', 'JP', 'MX'])('%s is opt-out', (country) =>
    expect(regimeForCountry(country)).toBe('opt-out'),
  );

  it('falls back to opt-in when the region is unknown', () => {
    expect(regimeForCountry(null)).toBe('opt-in');
  });
});

describe('normalizeCountry', () => {
  it('upper-cases and rejects placeholders and junk', () => {
    expect(normalizeCountry(' de ')).toBe('DE');
    expect(normalizeCountry('XX')).toBeNull();
    expect(normalizeCountry('USA')).toBeNull();
    expect(normalizeCountry(undefined)).toBeNull();
  });
});

describe('GPC header', () => {
  it('accepts only "1"', () => {
    expect(isGpcHeader('1')).toBe(true);
    expect(isGpcHeader('0')).toBe(false);
    expect(isGpcHeader('true')).toBe(false);
    expect(isGpcHeader(null)).toBe(false);
  });
});

describe('privacy signals codec', () => {
  it('round-trips country, region and gpc', () => {
    const encoded = encodePrivacySignals({
      country: 'US',
      region: 'CA',
      gpc: true,
    });
    expect(decodePrivacySignals(encodeURIComponent(encoded))).toEqual({
      country: 'US',
      region: 'CA',
      gpc: true,
    });
  });

  it('ignores malformed values', () => {
    expect(decodePrivacySignals('c=%E0%A4%A&gpc=yes')).toEqual({
      country: null,
      region: null,
      gpc: false,
    });
  });
});

describe('signalsFromRequest', () => {
  const none = { country: null, region: null, gpc: false };

  it('reads Vercel geo headers and Sec-GPC', () => {
    expect(
      signalsFromRequest(
        headers({
          'x-vercel-ip-country': 'us',
          'x-vercel-ip-country-region': 'ca',
          'sec-gpc': '1',
        }),
        none,
      ),
    ).toEqual({ country: 'US', region: 'CA', gpc: true });
  });

  it('falls back to Cloudflare, then to the stored country', () => {
    expect(
      signalsFromRequest(headers({ 'cf-ipcountry': 'DE' }), none).country,
    ).toBe('DE');
    expect(
      signalsFromRequest(headers({}), {
        country: 'US',
        region: 'NY',
        gpc: true,
      }),
    ).toEqual({ country: 'US', region: 'NY', gpc: false });
  });
});
