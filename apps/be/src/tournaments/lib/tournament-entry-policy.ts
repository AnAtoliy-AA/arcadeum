import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EconomySettingsService } from '../../economy/economy-settings.service';
import { GeoBlockService } from '../../common/guards/geo-block.guard';
import { parseCountryList } from '../../common/geo/geo-block.config';

/**
 * Compliance gate for PAID tournament entry (entry fee > 0).
 *
 * Paid entry with prizes can be treated as a prize competition or gambling
 * in some jurisdictions. Owner decisions (defaults keep current behaviour):
 * - `paid_tournament_entry_enabled` (economy setting, default 1): global
 *   kill switch for paid entry.
 * - `PAID_TOURNAMENT_BLOCKED_COUNTRIES` (env, ISO 3166-1, default empty):
 *   regions where paid entry is disabled.
 * The sanctions baseline always applies to paid entry.
 * Free tournaments are never affected.
 */
@Injectable()
export class TournamentEntryPolicy {
  private readonly blockedCountries: ReadonlySet<string>;

  constructor(
    config: ConfigService,
    private readonly economy: EconomySettingsService,
    private readonly geoBlock: GeoBlockService,
  ) {
    this.blockedCountries = new Set(
      parseCountryList(config.get<string>('PAID_TOURNAMENT_BLOCKED_COUNTRIES')),
    );
  }

  async assertPaidEntryAllowed(ip: string | undefined): Promise<void> {
    if ((await this.economy.getNumber('paid_tournament_entry_enabled')) !== 1) {
      throw new ForbiddenException({ code: 'PAID_ENTRY_DISABLED' });
    }
    const requesterIp = ip ?? 'unknown';
    const sanctions = await this.geoBlock.check(requesterIp, 'payments');
    if (sanctions.blocked) {
      throw new ForbiddenException({
        code: sanctions.code ?? 'GEO_SANCTIONED',
      });
    }
    if (await this.geoBlock.isInCountries(requesterIp, this.blockedCountries)) {
      throw new ForbiddenException({ code: 'PAID_ENTRY_REGION_BLOCKED' });
    }
  }
}
