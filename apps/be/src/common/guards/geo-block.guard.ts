import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  GeoBlockedCountry,
  type GeoBlockedCountryDocument,
} from '../schemas/geo-blocked-country.schema';
import { EconomySettingsService } from '../../economy/economy-settings.service';
import {
  GeoLocationService,
  type GeoLocation,
} from '../geo/geo-location.service';
import {
  DEFAULT_SANCTIONED_COUNTRIES,
  DEFAULT_SANCTIONED_REGIONS,
  parseCountryList,
  parseRegionList,
} from '../geo/geo-block.config';
import type { Request } from 'express';
import { extractClientIp } from '../utils/client-ip.util';

/**
 * - `payments`: any real-money payment (PayPal, gems, paid entry). Only the
 *   sanctions baseline applies.
 * - `crypto`: ARC checkout and token features. Sanctions baseline, plus the
 *   admin-managed country list (when `geo_block_enabled`), plus VPN checks.
 */
export type GeoBlockScope = 'payments' | 'crypto';

export type GeoBlockCode =
  | 'GEO_SANCTIONED'
  | 'GEO_CRYPTO_RESTRICTED'
  | 'GEO_VPN_BLOCKED'
  | 'GEO_UNVERIFIED';

export interface GeoBlockResult {
  blocked: boolean;
  code?: GeoBlockCode;
  reason?: string;
  country?: string;
  isVpn?: boolean;
}

/** Same resolution as rate limiting, so both agree on who the client is. */
export function clientIp(
  request: Request,
  options?: { trustCloudflare?: boolean },
): string {
  return extractClientIp(request, options);
}

@Injectable()
export class GeoBlockService {
  private readonly logger = new Logger(GeoBlockService.name);
  private readonly sanctionedCountries: ReadonlySet<string>;
  private readonly sanctionedRegions: ReadonlySet<string>;
  private readonly trustCloudflare: boolean;

  constructor(
    private readonly config: ConfigService,
    private readonly economy: EconomySettingsService,
    private readonly geo: GeoLocationService,
    @InjectModel(GeoBlockedCountry.name)
    private readonly countryModel: Model<GeoBlockedCountryDocument>,
  ) {
    this.trustCloudflare = this.config.get('TRUST_CF_CONNECTING_IP') === 'true';
    this.sanctionedCountries = new Set(
      parseCountryList(
        this.config.get<string>('SANCTIONED_COUNTRIES'),
        DEFAULT_SANCTIONED_COUNTRIES,
      ),
    );
    this.sanctionedRegions = new Set(
      parseRegionList(
        this.config.get<string>('SANCTIONED_REGIONS'),
        DEFAULT_SANCTIONED_REGIONS,
      ),
    );
  }

  /** Client address for `request`, honouring the Cloudflare option. */
  ipOf(request: Request): string {
    return clientIp(request, { trustCloudflare: this.trustCloudflare });
  }

  /** Backwards-compatible alias: the crypto scope (Solana Pay). */
  async checkIp(ip: string): Promise<GeoBlockResult> {
    return this.check(ip, 'crypto');
  }

  async check(ip: string, scope: GeoBlockScope): Promise<GeoBlockResult> {
    const [sanctionsOn, adminListOn, vpnOn, failClosed] = await Promise.all([
      this.flag('sanctions_block_enabled'),
      scope === 'crypto' ? this.flag('geo_block_enabled') : false,
      scope === 'crypto' ? this.flag('vpn_detection_enabled') : false,
      this.flag('geo_block_fail_closed'),
    ]);
    if (!sanctionsOn && !adminListOn && !vpnOn) return { blocked: false };

    const lookup = await this.geo.lookupDetailed(ip);
    if (lookup.status === 'skipped') return { blocked: false };
    if (lookup.status === 'failed') {
      // Lookup failed (provider down, rate limited, not configured). Real
      // money must never move on an unverified location, so the payments
      // scope always fails closed; the crypto scope follows the owner switch
      // `geo_block_fail_closed`.
      if (scope === 'payments' || failClosed) {
        return {
          blocked: true,
          code: 'GEO_UNVERIFIED',
          reason:
            'We could not verify your location right now. Please try again in a minute',
        };
      }
      return { blocked: false };
    }
    const location = lookup.location;

    if (sanctionsOn && this.isSanctioned(location)) {
      return {
        blocked: true,
        code: 'GEO_SANCTIONED',
        reason: 'This service is not available in your region',
        country: location.countryCode,
      };
    }

    if (adminListOn) {
      const listed = await this.countryModel
        .findOne({ countryCode: { $eq: location.countryCode }, active: true })
        .lean<{ reason?: string } | null>();
      if (listed) {
        return {
          blocked: true,
          code: 'GEO_CRYPTO_RESTRICTED',
          reason:
            listed.reason ||
            `Access blocked in your region (${location.countryCode})`,
          country: location.countryCode,
        };
      }
    }

    if (vpnOn && (await this.checkVpn(ip))) {
      return {
        blocked: true,
        code: 'GEO_VPN_BLOCKED',
        reason: 'VPN connections are not allowed',
        country: location.countryCode,
        isVpn: true,
      };
    }

    return { blocked: false, country: location.countryCode };
  }

  /** True when the caller's country is in `countries` (ISO 3166-1). */
  async isInCountries(
    ip: string,
    countries: ReadonlySet<string>,
  ): Promise<boolean> {
    if (countries.size === 0) return false;
    const location = await this.geo.lookup(ip);
    return location !== null && countries.has(location.countryCode);
  }

  isSanctioned(location: GeoLocation): boolean {
    if (this.sanctionedCountries.has(location.countryCode)) return true;
    return (
      location.regionCode !== null &&
      this.sanctionedRegions.has(location.regionCode)
    );
  }

  async getBlockedCountries() {
    return this.countryModel.find({ active: true }).lean();
  }

  async addBlockedCountry(countryCode: string, reason?: string) {
    const sanitizedCode = String(countryCode)
      .toUpperCase()
      .replace(/[^A-Z]/g, '');
    return this.countryModel.findOneAndUpdate(
      { countryCode: sanitizedCode },
      {
        countryCode: sanitizedCode,
        reason: String(reason || '').slice(0, 500),
        active: true,
      },
      { upsert: true, returnDocument: 'after' },
    );
  }

  async removeBlockedCountry(countryCode: string) {
    const sanitizedCode = String(countryCode)
      .toUpperCase()
      .replace(/[^A-Z]/g, '');
    return this.countryModel.findOneAndUpdate(
      { countryCode: sanitizedCode },
      { active: false },
      { returnDocument: 'after' },
    );
  }

  private async flag(
    key:
      | 'sanctions_block_enabled'
      | 'geo_block_enabled'
      | 'vpn_detection_enabled'
      | 'geo_block_fail_closed',
  ): Promise<boolean> {
    return (await this.economy.getNumber(key)) === 1;
  }

  private async checkVpn(ip: string): Promise<boolean> {
    try {
      const apiKey = this.config.get<string>('VPN_CHECK_API_KEY');
      if (!apiKey) return false;

      const res = await fetch(
        `https://ipqualityscore.com/api/json/ip/${apiKey}/${encodeURIComponent(ip)}`,
        { signal: AbortSignal.timeout(3_000) },
      );
      if (!res.ok) return false;
      const data = (await res.json()) as { proxy?: boolean; vpn?: boolean };
      return data.proxy === true || data.vpn === true;
    } catch {
      this.logger.warn(`Failed to check VPN for IP: ${ip}`);
      return false;
    }
  }
}

async function enforce(
  service: GeoBlockService,
  context: ExecutionContext,
  scope: GeoBlockScope,
): Promise<boolean> {
  const request = context.switchToHttp().getRequest<Request>();
  const result = await service.check(service.ipOf(request), scope);
  if (result.blocked) {
    throw new ForbiddenException({
      code: result.code ?? 'GEO_SANCTIONED',
      message: result.reason ?? 'Access blocked',
    });
  }
  return true;
}

/** Crypto scope: ARC checkout and token-related endpoints. */
@Injectable()
export class GeoBlockGuard implements CanActivate {
  constructor(private readonly geoBlock: GeoBlockService) {}

  canActivate(context: ExecutionContext): Promise<boolean> {
    return enforce(this.geoBlock, context, 'crypto');
  }
}

/** Payments scope: sanctions baseline for every real-money payment. */
@Injectable()
export class PaymentsGeoGuard implements CanActivate {
  constructor(private readonly geoBlock: GeoBlockService) {}

  canActivate(context: ExecutionContext): Promise<boolean> {
    return enforce(this.geoBlock, context, 'payments');
  }
}
