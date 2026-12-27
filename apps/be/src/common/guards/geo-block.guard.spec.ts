import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { Model } from 'mongoose';
import {
  GeoBlockGuard,
  GeoBlockService,
  PaymentsGeoGuard,
} from './geo-block.guard';
import type { EconomySettingsService } from '../../economy/economy-settings.service';
import type {
  GeoLocation,
  GeoLocationService,
} from '../geo/geo-location.service';
import type { GeoBlockedCountryDocument } from '../schemas/geo-blocked-country.schema';

type Flags = Partial<Record<string, number>>;

function build(opts: {
  flags?: Flags;
  location?: GeoLocation | null;
  env?: Record<string, string>;
  adminListed?: { reason?: string } | null;
  skipped?: boolean;
}) {
  const flags: Flags = {
    sanctions_block_enabled: 1,
    geo_block_enabled: 0,
    vpn_detection_enabled: 0,
    geo_block_fail_closed: 0,
    ...opts.flags,
  };
  const economy = {
    getNumber: jest.fn((key: string) => Promise.resolve(flags[key] ?? 0)),
  } as unknown as EconomySettingsService;
  const config = {
    get: jest.fn((key: string) => opts.env?.[key]),
  } as unknown as ConfigService;
  const geo = {
    lookup: jest.fn().mockResolvedValue(opts.location ?? null),
    lookupDetailed: jest
      .fn()
      .mockResolvedValue(
        opts.skipped
          ? { status: 'skipped' }
          : opts.location
            ? { status: 'ok', location: opts.location }
            : { status: 'failed' },
      ),
  } as unknown as GeoLocationService;
  const findOne = jest.fn().mockReturnValue({
    lean: jest.fn().mockResolvedValue(opts.adminListed ?? null),
  });
  const model = { findOne } as unknown as Model<GeoBlockedCountryDocument>;
  const service = new GeoBlockService(config, economy, geo, model);
  return { service, findOne, geo };
}

const loc = (countryCode: string, regionCode: string | null = null) => ({
  countryCode,
  regionCode,
});

describe('GeoBlockService', () => {
  it('blocks the default sanctions baseline in the payments scope', async () => {
    for (const cc of ['CU', 'IR', 'KP', 'SY']) {
      const { service } = build({ location: loc(cc) });
      await expect(service.check('1.2.3.4', 'payments')).resolves.toEqual(
        expect.objectContaining({ blocked: true, code: 'GEO_SANCTIONED' }),
      );
    }
  });

  it('blocks sanctioned regions (Crimea) by ISO 3166-2 code', async () => {
    const { service } = build({ location: loc('UA', 'UA-43') });
    const result = await service.check('1.2.3.4', 'payments');
    expect(result.blocked).toBe(true);
  });

  it('allows other regions of the same country', async () => {
    const { service } = build({ location: loc('UA', 'UA-30') });
    const result = await service.check('1.2.3.4', 'payments');
    expect(result.blocked).toBe(false);
  });

  it('honours the SANCTIONED_COUNTRIES override', async () => {
    const { service } = build({
      location: loc('CU'),
      env: { SANCTIONED_COUNTRIES: 'XX' },
    });
    expect((await service.check('1.2.3.4', 'payments')).blocked).toBe(false);
  });

  it('skips the lookup entirely when every switch is off', async () => {
    const { service, geo } = build({
      flags: { sanctions_block_enabled: 0 },
      location: loc('IR'),
    });
    expect((await service.check('1.2.3.4', 'payments')).blocked).toBe(false);
    expect(geo.lookup).not.toHaveBeenCalled();
  });

  it('never consults the admin crypto list in the payments scope', async () => {
    const { service, findOne } = build({
      flags: { geo_block_enabled: 1 },
      location: loc('CN'),
      adminListed: { reason: 'crypto banned' },
    });
    expect((await service.check('1.2.3.4', 'payments')).blocked).toBe(false);
    expect(findOne).not.toHaveBeenCalled();
  });

  it('applies the admin list in the crypto scope when enabled', async () => {
    const { service } = build({
      flags: { geo_block_enabled: 1 },
      location: loc('CN'),
      adminListed: { reason: 'crypto banned' },
    });
    await expect(service.check('1.2.3.4', 'crypto')).resolves.toEqual(
      expect.objectContaining({
        blocked: true,
        code: 'GEO_CRYPTO_RESTRICTED',
        reason: 'crypto banned',
      }),
    );
  });

  it('applies the sanctions baseline in the crypto scope', async () => {
    const { service } = build({ location: loc('KP') });
    expect((await service.check('1.2.3.4', 'crypto')).code).toBe(
      'GEO_SANCTIONED',
    );
  });

  it('fails closed for payments when the lookup fails, even with the flag off', async () => {
    const { service } = build({ location: null });
    const res = await service.check('1.2.3.4', 'payments');
    expect(res).toEqual(
      expect.objectContaining({ blocked: true, code: 'GEO_UNVERIFIED' }),
    );
    expect(res.reason).toMatch(/try again/i);
  });

  it('stays open for the crypto scope when the lookup fails and the flag is off', async () => {
    const { service } = build({ location: null });
    expect((await service.check('1.2.3.4', 'crypto')).blocked).toBe(false);
  });

  it('allows private/loopback addresses (local dev) without a lookup verdict', async () => {
    const { service } = build({ location: null, skipped: true });
    expect((await service.check('127.0.0.1', 'payments')).blocked).toBe(false);
  });

  it('fails closed when geo_block_fail_closed is on', async () => {
    const { service } = build({
      location: null,
      flags: { geo_block_fail_closed: 1 },
    });
    expect((await service.check('1.2.3.4', 'payments')).code).toBe(
      'GEO_UNVERIFIED',
    );
  });

  it('isInCountries matches only listed countries', async () => {
    const { service } = build({ location: loc('US') });
    await expect(service.isInCountries('ip', new Set(['US']))).resolves.toBe(
      true,
    );
    await expect(service.isInCountries('ip', new Set(['GB']))).resolves.toBe(
      false,
    );
    await expect(service.isInCountries('ip', new Set())).resolves.toBe(false);
  });
});

describe('geo guards', () => {
  const ctx = {
    switchToHttp: () => ({ getRequest: () => ({ ip: '5.6.7.8' }) }),
  } as unknown as ExecutionContext;

  it('PaymentsGeoGuard throws a coded 403 for sanctioned callers', async () => {
    const { service } = build({ location: loc('IR') });
    const guard = new PaymentsGeoGuard(service);
    await expect(guard.canActivate(ctx)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    await expect(guard.canActivate(ctx)).rejects.toMatchObject({
      response: { code: 'GEO_SANCTIONED' },
    });
  });

  it('GeoBlockGuard lets unrestricted callers through', async () => {
    const { service } = build({ location: loc('DE') });
    await expect(new GeoBlockGuard(service).canActivate(ctx)).resolves.toBe(
      true,
    );
  });
});
