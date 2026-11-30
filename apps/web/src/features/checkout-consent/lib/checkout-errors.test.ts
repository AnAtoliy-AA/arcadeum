import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/lib/api-client';
import { checkoutBlockKey } from './checkout-errors';
import { pricesIncludeTax } from '@/shared/config/checkout-config';

describe('checkoutBlockKey', () => {
  it('maps geo-block codes', () => {
    expect(checkoutBlockKey({ code: 'GEO_SANCTIONED' })).toBe('regionBlocked');
    expect(checkoutBlockKey({ code: 'GEO_CRYPTO_RESTRICTED' })).toBe(
      'cryptoRestricted',
    );
    expect(checkoutBlockKey({ code: 'GEO_VPN_BLOCKED' })).toBe('vpnBlocked');
    expect(checkoutBlockKey({ code: 'GEO_UNVERIFIED' })).toBe('unverified');
  });

  it('maps the ARC risk acknowledgement and age policy denials', () => {
    expect(checkoutBlockKey({ code: 'ARC_RISK_ACK_REQUIRED' })).toBe(
      'riskAckRequired',
    );
    expect(
      checkoutBlockKey({ message: 'age_restricted', band: 'undeclared' }),
    ).toBe('ageUndeclared');
    expect(checkoutBlockKey({ message: 'age_restricted', band: 'minor' })).toBe(
      'ageRestricted',
    );
  });

  it('reads the filtered backend shape (extra fields under details)', () => {
    expect(
      checkoutBlockKey({
        statusCode: 403,
        message: 'Access blocked',
        details: { code: 'GEO_SANCTIONED' },
      }),
    ).toBe('regionBlocked');
    expect(
      checkoutBlockKey({
        statusCode: 403,
        message: 'age_restricted',
        details: { capability: 'crypto', band: 'undeclared' },
      }),
    ).toBe('ageUndeclared');
    expect(
      checkoutBlockKey({
        statusCode: 403,
        message: 'arc.riskAckRequired',
        details: { code: 'ARC_RISK_ACK_REQUIRED' },
      }),
    ).toBe('riskAckRequired');
  });

  it('reads the body of an ApiError', () => {
    const err = new ApiError('blocked', 403, { code: 'GEO_SANCTIONED' });
    expect(checkoutBlockKey(err)).toBe('regionBlocked');
  });

  it('returns null for unrelated errors', () => {
    expect(checkoutBlockKey(new Error('boom'))).toBeNull();
    expect(checkoutBlockKey({ code: 'SOMETHING_ELSE' })).toBeNull();
    expect(checkoutBlockKey(null)).toBeNull();
  });
});

describe('pricesIncludeTax', () => {
  it('defaults to tax-inclusive final prices', () => {
    expect(pricesIncludeTax(undefined)).toBe(true);
    expect(pricesIncludeTax('true')).toBe(true);
  });

  it('can be switched off explicitly', () => {
    expect(pricesIncludeTax('false')).toBe(false);
    expect(pricesIncludeTax(' FALSE ')).toBe(false);
  });
});
