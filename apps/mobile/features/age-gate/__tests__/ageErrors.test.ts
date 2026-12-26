import { describe, it, expect } from '@jest/globals';
import {
  ageErrorTranslation,
  parseAgeError,
  parseAgeErrorText,
} from '../lib/ageErrors';

describe('parseAgeError', () => {
  it('reads age_restricted with the band inside details', () => {
    expect(
      parseAgeError({
        message: 'age_restricted',
        details: { capability: 'chat', band: 'minor' },
      }),
    ).toEqual({ kind: 'restricted' });
  });

  it('maps an undeclared band to the confirm-your-age message', () => {
    expect(
      parseAgeError({
        message: 'age_restricted',
        details: { band: 'undeclared' },
      }),
    ).toEqual({ kind: 'undeclared' });
  });

  it('reads the minimum age for age_below_minimum', () => {
    const err = parseAgeError({
      message: 'age_below_minimum',
      details: { minimumAge: 21 },
    });
    expect(err).toEqual({ kind: 'belowMinimum', minimumAge: 21 });
    expect(ageErrorTranslation(err!, 18)).toEqual({
      key: 'ageGate.errors.belowMinimum',
      replacements: { age: 21 },
    });
  });

  it('falls back to the default age when the body omits it', () => {
    const err = parseAgeError({ message: 'age_below_minimum' });
    expect(ageErrorTranslation(err!, 18).replacements).toEqual({ age: 18 });
  });

  it('handles required and invalid, and ignores unrelated errors', () => {
    expect(parseAgeError({ message: 'age_required' })).toEqual({
      kind: 'required',
    });
    expect(parseAgeError({ message: 'age_invalid' })).toEqual({
      kind: 'invalid',
    });
    expect(parseAgeError({ message: 'Unauthorized' })).toBeNull();
    expect(parseAgeError(null)).toBeNull();
    expect(parseAgeErrorText('not json')).toBeNull();
  });
});
