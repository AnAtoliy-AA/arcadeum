import { ApiError } from '@/shared/lib/api-client';
import type { AgeBand, AgeCapability, BirthYearMonth } from '../api';

/** Fallback when /age/policy cannot be reached: the published 18+ rule. */
export const DEFAULT_MINIMUM_AGE = 18;
const OLDEST_PLAUSIBLE_AGE = 120;

/**
 * Lower-bound age from month and year (same rule as the backend): the
 * birth month counts as birthday not yet reached.
 */
export function computeAge(
  dob: BirthYearMonth,
  now: Date = new Date(),
): number {
  const month = now.getUTCMonth() + 1;
  let age = now.getUTCFullYear() - dob.birthYear;
  if (month <= dob.birthMonth) age -= 1;
  return age;
}

export function isPlausibleBirth(
  dob: BirthYearMonth,
  now: Date = new Date(),
): boolean {
  const { birthYear, birthMonth } = dob;
  if (!Number.isInteger(birthYear) || !Number.isInteger(birthMonth)) {
    return false;
  }
  if (birthMonth < 1 || birthMonth > 12) return false;
  const year = now.getUTCFullYear();
  if (birthYear > year) return false;
  if (birthYear === year && birthMonth > now.getUTCMonth() + 1) return false;
  return year - birthYear <= OLDEST_PLAUSIBLE_AGE;
}

/** Newest first, so no plausible adult year is "preselected" by order. */
export function birthYearOptions(now: Date = new Date()): number[] {
  const year = now.getUTCFullYear();
  return Array.from({ length: OLDEST_PLAUSIBLE_AGE + 1 }, (_, i) => year - i);
}

/** Parse the two select values ("" = not chosen). */
export function parseBirthInput(
  year: string,
  month: string,
): BirthYearMonth | null {
  if (!year || !month) return null;
  const dob = { birthYear: Number(year), birthMonth: Number(month) };
  return Number.isInteger(dob.birthYear) && Number.isInteger(dob.birthMonth)
    ? dob
    : null;
}

export type BirthInputState = 'empty' | 'invalid' | 'under_minimum' | 'ok';

export function evaluateBirthInput(
  dob: BirthYearMonth | null,
  minimumAge: number,
  now: Date = new Date(),
): BirthInputState {
  if (!dob) return 'empty';
  if (!isPlausibleBirth(dob, now)) return 'invalid';
  return computeAge(dob, now) < minimumAge ? 'under_minimum' : 'ok';
}

export interface AgeRestriction {
  capability: AgeCapability | null;
  band: AgeBand | null;
}

function readDetails(data: unknown): Record<string, unknown> | null {
  if (!data || typeof data !== 'object') return null;
  const record = data as Record<string, unknown>;
  const details = record.details;
  return details && typeof details === 'object'
    ? (details as Record<string, unknown>)
    : record;
}

/**
 * Recognise the backend 403 `age_restricted` error so features (shop,
 * wallet, chat, tournaments) can show a localized explanation or the
 * age prompt (band `undeclared`).
 */
export function getAgeRestriction(error: unknown): AgeRestriction | null {
  if (!(error instanceof ApiError) || error.status !== 403) return null;
  if (error.message !== 'age_restricted') return null;
  const details = readDetails(error.data);
  return {
    capability:
      typeof details?.capability === 'string'
        ? (details.capability as AgeCapability)
        : null,
    band: typeof details?.band === 'string' ? (details.band as AgeBand) : null,
  };
}

/** i18n key (under `auth.ageGate.restricted`) for an age restriction. */
export function restrictionMessageKey(restriction: AgeRestriction): string {
  if (restriction.band === 'undeclared')
    return 'auth.ageGate.restricted.undeclared';
  switch (restriction.capability) {
    case 'purchases':
      return 'auth.ageGate.restricted.purchases';
    case 'crypto':
      return 'auth.ageGate.restricted.crypto';
    case 'prize_tournaments':
      return 'auth.ageGate.restricted.prizeTournaments';
    case 'chat_public':
    case 'chat_friends':
      return 'auth.ageGate.restricted.chat';
    default:
      return 'auth.ageGate.restricted.generic';
  }
}
