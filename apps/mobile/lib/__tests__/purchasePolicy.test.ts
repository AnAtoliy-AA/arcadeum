import { describe, expect, it } from '@jest/globals';
import { arePurchasesAvailable } from '../purchasePolicy';

describe('arePurchasesAvailable', () => {
  it('hides purchases on native apps by default', () => {
    expect(arePurchasesAvailable('ios', undefined)).toBe(false);
    expect(arePurchasesAvailable('android', undefined)).toBe(false);
    expect(arePurchasesAvailable('android', 'false')).toBe(false);
    expect(arePurchasesAvailable('ios', '1')).toBe(false);
  });

  it('allows purchases on native only when explicitly enabled', () => {
    expect(arePurchasesAvailable('ios', 'true')).toBe(true);
    expect(arePurchasesAvailable('android', ' TRUE ')).toBe(true);
  });

  it('always allows purchases on the web build', () => {
    expect(arePurchasesAvailable('web', undefined)).toBe(true);
  });
});
