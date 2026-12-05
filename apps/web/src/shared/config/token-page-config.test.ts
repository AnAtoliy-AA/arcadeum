import { describe, expect, it } from 'vitest';
import { isTokenMarketDataEnabled } from './token-page-config';

describe('isTokenMarketDataEnabled', () => {
  it('is off unless explicitly set to true', () => {
    expect(isTokenMarketDataEnabled(undefined)).toBe(false);
    expect(isTokenMarketDataEnabled('')).toBe(false);
    expect(isTokenMarketDataEnabled('1')).toBe(false);
    expect(isTokenMarketDataEnabled('false')).toBe(false);
  });

  it('accepts true in any case', () => {
    expect(isTokenMarketDataEnabled('true')).toBe(true);
    expect(isTokenMarketDataEnabled(' TRUE ')).toBe(true);
  });
});
