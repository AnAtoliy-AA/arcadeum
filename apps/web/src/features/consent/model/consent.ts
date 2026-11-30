// Pure consent logic: record codec and the effective decision per category.

import {
  CONSENT_VERSION,
  OPTIONAL_CONSENT_CATEGORIES,
  type ConsentCategory,
  type ConsentChoices,
  type ConsentMethod,
  type ConsentRecord,
  type ConsentRegime,
} from './types';

export const ALL_GRANTED: ConsentChoices = {
  preferences: true,
  analytics: true,
  marketing: true,
};

export const ALL_DENIED: ConsentChoices = {
  preferences: false,
  analytics: false,
  marketing: false,
};

export function createRecord(
  method: ConsentMethod,
  choices: ConsentChoices,
  gpc: boolean,
  now: Date = new Date(),
): ConsentRecord {
  return {
    v: CONSENT_VERSION,
    ts: now.toISOString(),
    method,
    // GPC is an opt-out of sale/sharing that a banner click cannot override.
    choices: { ...choices, marketing: choices.marketing && !gpc },
    gpc,
  };
}

export function encodeRecord(record: ConsentRecord): string {
  return encodeURIComponent(JSON.stringify(record));
}

function isMethod(value: unknown): value is ConsentMethod {
  return value === 'accept_all' || value === 'reject_all' || value === 'custom';
}

/** Parses a stored record; outdated or malformed records count as absent. */
export function decodeRecord(
  raw: string | null | undefined,
): ConsentRecord | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(decodeURIComponent(raw));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object') return null;
  const candidate = parsed as Partial<ConsentRecord>;
  if (candidate.v !== CONSENT_VERSION) return null;
  if (
    typeof candidate.ts !== 'string' ||
    Number.isNaN(Date.parse(candidate.ts))
  )
    return null;
  if (!isMethod(candidate.method)) return null;
  const choices = candidate.choices;
  if (!choices || typeof choices !== 'object') return null;
  const normalized = {} as ConsentChoices;
  for (const category of OPTIONAL_CONSENT_CATEGORIES) {
    if (typeof choices[category] !== 'boolean') return null;
    normalized[category] = choices[category];
  }
  return {
    v: CONSENT_VERSION,
    ts: candidate.ts,
    method: candidate.method,
    choices: normalized,
    gpc: candidate.gpc === true,
  };
}

/**
 * Defaults before the visitor decides. Opt-in regions get nothing optional;
 * opt-out regions get preferences and analytics unless GPC objects.
 * Marketing is never on by default: the product runs no marketing tags.
 */
export function defaultChoices(
  regime: ConsentRegime,
  gpc: boolean,
): ConsentChoices {
  if (regime === 'opt-in') return { ...ALL_DENIED };
  return { preferences: true, analytics: !gpc, marketing: false };
}

export type ConsentContext = {
  record: ConsentRecord | null;
  regime: ConsentRegime;
  gpc: boolean;
};

/** The choices currently in force, stored or defaulted. */
export function effectiveChoices(context: ConsentContext): ConsentChoices {
  const base =
    context.record?.choices ?? defaultChoices(context.regime, context.gpc);
  return { ...base, marketing: base.marketing && !context.gpc };
}

export function isAllowed(
  context: ConsentContext,
  category: ConsentCategory,
): boolean {
  if (category === 'necessary') return true;
  return effectiveChoices(context)[category];
}
