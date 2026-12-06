/**
 * Jurisdiction lists used by the compliance geo-blocks.
 *
 * Engineering defaults, NOT legal advice: the final lists are an owner
 * decision (lawyer-confirmed) and can be overridden through env.
 */

/**
 * Comprehensively sanctioned jurisdictions (UN/EU/UK/US baseline): Cuba,
 * Iran, North Korea, Syria. Override with `SANCTIONED_COUNTRIES`.
 */
export const DEFAULT_SANCTIONED_COUNTRIES = ['CU', 'IR', 'KP', 'SY'] as const;

/**
 * Sanctioned regions as ISO 3166-2 codes: Crimea (UA-43) and Sevastopol
 * (UA-40). Donetsk/Luhansk (UA-14, UA-09) are NOT in the default because
 * the IP provider only resolves whole oblasts, which would also block
 * government-controlled areas; adding them is an owner decision.
 * Override with `SANCTIONED_REGIONS`.
 */
export const DEFAULT_SANCTIONED_REGIONS = ['UA-43', 'UA-40'] as const;

const COUNTRY_RE = /^[A-Z]{2}$/;
const REGION_RE = /^[A-Z]{2}-[A-Z0-9]{1,3}$/;

function parseList(raw: string | undefined, pattern: RegExp): string[] | null {
  if (raw === undefined) return null;
  return raw
    .split(',')
    .map((code) => code.trim().toUpperCase())
    .filter((code) => pattern.test(code));
}

/** Parses a comma-separated ISO 3166-1 list; `undefined` yields the fallback. */
export function parseCountryList(
  raw: string | undefined,
  fallback: readonly string[] = [],
): string[] {
  return parseList(raw, COUNTRY_RE) ?? [...fallback];
}

/** Parses a comma-separated ISO 3166-2 list; `undefined` yields the fallback. */
export function parseRegionList(
  raw: string | undefined,
  fallback: readonly string[] = [],
): string[] {
  return parseList(raw, REGION_RE) ?? [...fallback];
}
