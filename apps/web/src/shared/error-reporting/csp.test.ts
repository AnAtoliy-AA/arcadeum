import { describe, expect, it } from 'vitest';
import { sentryCspOrigins } from './csp';

describe('sentryCspOrigins', () => {
  it('returns the DSN host origin', () => {
    expect(sentryCspOrigins('https://key@errors.example.com/42')).toEqual([
      'https://errors.example.com',
    ]);
  });
  it('allows nothing when reporting is off or the DSN is invalid', () => {
    expect(sentryCspOrigins(undefined)).toEqual([]);
    expect(sentryCspOrigins('')).toEqual([]);
    expect(sentryCspOrigins('nonsense')).toEqual([]);
  });
});
