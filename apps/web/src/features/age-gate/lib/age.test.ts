import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/lib/api-client';
import {
  birthYearOptions,
  computeAge,
  evaluateBirthInput,
  getAgeRestriction,
  isPlausibleBirth,
  parseBirthInput,
  restrictionMessageKey,
} from './age';

const NOW = new Date(Date.UTC(2026, 5, 15));

describe('age helpers', () => {
  it('computes a conservative lower-bound age', () => {
    expect(computeAge({ birthYear: 2008, birthMonth: 5 }, NOW)).toBe(18);
    expect(computeAge({ birthYear: 2008, birthMonth: 6 }, NOW)).toBe(17);
  });

  it('flags implausible dates', () => {
    expect(isPlausibleBirth({ birthYear: 2026, birthMonth: 7 }, NOW)).toBe(
      false,
    );
    expect(isPlausibleBirth({ birthYear: 1990, birthMonth: 1 }, NOW)).toBe(
      true,
    );
  });

  it('parses only complete inputs', () => {
    expect(parseBirthInput('', '3')).toBeNull();
    expect(parseBirthInput('1990', '')).toBeNull();
    expect(parseBirthInput('1990', '3')).toEqual({
      birthYear: 1990,
      birthMonth: 3,
    });
  });

  it('evaluates the input against a minimum age', () => {
    expect(evaluateBirthInput(null, 18, NOW)).toBe('empty');
    expect(
      evaluateBirthInput({ birthYear: 2030, birthMonth: 1 }, 18, NOW),
    ).toBe('invalid');
    expect(
      evaluateBirthInput({ birthYear: 2010, birthMonth: 1 }, 18, NOW),
    ).toBe('under_minimum');
    expect(
      evaluateBirthInput({ birthYear: 1990, birthMonth: 1 }, 18, NOW),
    ).toBe('ok');
  });

  it('lists years newest first with no default', () => {
    const years = birthYearOptions(NOW);
    expect(years[0]).toBe(2026);
    expect(years).toHaveLength(121);
  });

  it('recognises backend age restrictions', () => {
    const err = new ApiError('age_restricted', 403, {
      message: 'age_restricted',
      details: { capability: 'purchases', band: 'undeclared' },
    });
    const r = getAgeRestriction(err);
    expect(r).toEqual({ capability: 'purchases', band: 'undeclared' });
    expect(restrictionMessageKey(r!)).toBe(
      'auth.ageGate.restricted.undeclared',
    );
    expect(restrictionMessageKey({ capability: 'crypto', band: 'minor' })).toBe(
      'auth.ageGate.restricted.crypto',
    );
    expect(getAgeRestriction(new ApiError('nope', 403))).toBeNull();
    expect(getAgeRestriction(new Error('x'))).toBeNull();
  });
});
