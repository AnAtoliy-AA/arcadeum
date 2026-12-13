// Regional consent rules and the privacy-signals cookie codec. Pure and
// runtime-agnostic: used by the proxy (edge) and by the client store.

import type { ConsentRegime, PrivacySignals } from './types';

/** EU member states plus Iceland, Liechtenstein and Norway. */
// prettier-ignore
const EEA = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR',
  'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK',
  'SI', 'ES', 'SE', 'IS', 'LI', 'NO',
];

/**
 * Countries whose law expects prior consent for non-essential cookies:
 * EEA (GDPR + ePrivacy), UK (UK GDPR + PECR), Switzerland (revFADP),
 * Brazil (LGPD), Canada (PIPEDA / Quebec Law 25), South Korea (PIPA),
 * South Africa (POPIA), Turkey (KVKK), India (DPDP Act) and the CIS markets
 * the product is localized for (Russia 152-FZ, Belarus, Ukraine, Kazakhstan).
 */
// prettier-ignore
const OPT_IN_COUNTRIES = new Set<string>([
  ...EEA,
  'GB', 'CH', 'BR', 'CA', 'KR', 'ZA', 'TR', 'IN', 'RU', 'BY', 'UA', 'KZ',
]);

const COUNTRY_PATTERN = /^[A-Z]{2}$/;
const REGION_PATTERN = /^[A-Z0-9]{1,3}$/;

export function normalizeCountry(
  raw: string | null | undefined,
): string | null {
  const value = raw?.trim().toUpperCase();
  // `XX` / `T1` are the CDN placeholders for unknown / Tor.
  if (!value || !COUNTRY_PATTERN.test(value) || value === 'XX') return null;
  return value;
}

function normalizeRegion(raw: string | null | undefined): string | null {
  const value = raw?.trim().toUpperCase();
  return value && REGION_PATTERN.test(value) ? value : null;
}

/** Unknown regions get the strictest (opt-in) behaviour. */
export function regimeForCountry(country: string | null): ConsentRegime {
  if (!country) return 'opt-in';
  return OPT_IN_COUNTRIES.has(country) ? 'opt-in' : 'opt-out';
}

/** `Sec-GPC: 1` is the only valid "on" value per the GPC spec. */
export function isGpcHeader(value: string | null | undefined): boolean {
  return value?.trim() === '1';
}

export function encodePrivacySignals(signals: PrivacySignals): string {
  const params = new URLSearchParams();
  if (signals.country) params.set('c', signals.country);
  if (signals.region) params.set('r', signals.region);
  if (signals.gpc) params.set('gpc', '1');
  return params.toString();
}

export function decodePrivacySignals(
  raw: string | null | undefined,
): PrivacySignals {
  if (!raw) return { country: null, region: null, gpc: false };
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(decodeURIComponent(raw));
  } catch {
    return { country: null, region: null, gpc: false };
  }
  return {
    country: normalizeCountry(params.get('c')),
    region: normalizeRegion(params.get('r')),
    gpc: params.get('gpc') === '1',
  };
}

type HeaderReader = { get(name: string): string | null };

/**
 * Builds the signals for a request. Geo headers are set by the hosting edge
 * (Vercel / Cloudflare) and cannot be spoofed there; when absent (local dev)
 * the previously stored country is kept.
 */
export function signalsFromRequest(
  headers: HeaderReader,
  previous: PrivacySignals,
): PrivacySignals {
  const country =
    normalizeCountry(headers.get('x-vercel-ip-country')) ??
    normalizeCountry(headers.get('cf-ipcountry'));
  return {
    country: country ?? previous.country,
    region: country
      ? normalizeRegion(headers.get('x-vercel-ip-country-region'))
      : previous.region,
    gpc: isGpcHeader(headers.get('sec-gpc')),
  };
}
