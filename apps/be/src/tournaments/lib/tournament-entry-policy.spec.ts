import type { ConfigService } from '@nestjs/config';
import { TournamentEntryPolicy } from './tournament-entry-policy';
import type { EconomySettingsService } from '../../economy/economy-settings.service';
import type { GeoBlockService } from '../../common/guards/geo-block.guard';

function build(opts: {
  enabled?: number;
  sanctioned?: boolean;
  inBlockedCountry?: boolean;
  blockedEnv?: string;
}) {
  const economy = {
    getNumber: jest.fn().mockResolvedValue(opts.enabled ?? 1),
  } as unknown as EconomySettingsService;
  const config = {
    get: jest.fn((key: string) =>
      key === 'PAID_TOURNAMENT_BLOCKED_COUNTRIES' ? opts.blockedEnv : undefined,
    ),
  } as unknown as ConfigService;
  const isInCountries = jest
    .fn()
    .mockResolvedValue(opts.inBlockedCountry ?? false);
  const geo = {
    check: jest
      .fn()
      .mockResolvedValue(
        opts.sanctioned
          ? { blocked: true, code: 'GEO_SANCTIONED' }
          : { blocked: false },
      ),
    isInCountries,
  } as unknown as GeoBlockService;
  return {
    policy: new TournamentEntryPolicy(config, economy, geo),
    geo,
    isInCountries,
  };
}

describe('TournamentEntryPolicy', () => {
  it('allows paid entry by default', async () => {
    const { policy } = build({});
    await expect(policy.assertPaidEntryAllowed('1.1.1.1')).resolves.toBe(
      undefined,
    );
  });

  it('rejects all paid entry when the global switch is off', async () => {
    const { policy } = build({ enabled: 0 });
    await expect(
      policy.assertPaidEntryAllowed('1.1.1.1'),
    ).rejects.toMatchObject({ response: { code: 'PAID_ENTRY_DISABLED' } });
  });

  it('rejects sanctioned callers', async () => {
    const { policy, geo } = build({ sanctioned: true });
    await expect(
      policy.assertPaidEntryAllowed('1.1.1.1'),
    ).rejects.toMatchObject({ response: { code: 'GEO_SANCTIONED' } });
    expect(geo.check).toHaveBeenCalledWith('1.1.1.1', 'payments');
  });

  it('rejects callers from a configured region', async () => {
    const { policy, isInCountries } = build({
      blockedEnv: 'us, gb',
      inBlockedCountry: true,
    });
    await expect(
      policy.assertPaidEntryAllowed('1.1.1.1'),
    ).rejects.toMatchObject({
      response: { code: 'PAID_ENTRY_REGION_BLOCKED' },
    });
    expect(isInCountries).toHaveBeenCalledWith(
      '1.1.1.1',
      new Set(['US', 'GB']),
    );
  });
});
