import { Injectable, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Dev-only default: ip-api.com free tier is plain HTTP and rate limited, so
 * it is never used in production. Set `GEO_LOOKUP_URL` (HTTPS) there.
 */
const DEV_LOOKUP_URL = 'http://ip-api.com/json/{ip}';
const LOOKUP_TIMEOUT_MS = 3_000;
const CACHE_TTL_MS = 10 * 60_000;
const CACHE_MAX_ENTRIES = 5_000;

export interface GeoLocation {
  /** ISO 3166-1 alpha-2, upper case (e.g. `IR`). */
  countryCode: string;
  /**
   * ISO 3166-2 subdivision code (e.g. `UA-43`), or null when the provider
   * returned no region.
   */
  regionCode: string | null;
}

interface CacheEntry {
  value: GeoLocation | null;
  expiresAt: number;
}

/**
 * Outcome of a lookup. `skipped` is an address that has no public location
 * (loopback, private range: local dev); `failed` means the check could not be
 * made (provider down, rate limited, not configured, no address) and callers
 * guarding payments must treat it as unverified.
 */
export type GeoLookupResult =
  | { status: 'ok'; location: GeoLocation }
  | { status: 'skipped' }
  | { status: 'failed' };

/**
 * Country + region lookup for compliance checks (sanctions, crypto
 * restrictions). Results are cached in memory so a checkout burst does not
 * exhaust the provider's rate limit. Never throws: a failed lookup is null.
 */
@Injectable()
export class GeoLocationService {
  private readonly logger = new Logger(GeoLocationService.name);
  private readonly cache = new Map<string, CacheEntry>();
  /** Last good answer per IP, served when the provider fails later. */
  private readonly lastKnown = new Map<string, GeoLocation>();
  private warnedUnconfigured = false;

  constructor(@Optional() private readonly config?: ConfigService) {}

  async lookup(ip: string | null | undefined): Promise<GeoLocation | null> {
    const result = await this.lookupDetailed(ip);
    return result.status === 'ok' ? result.location : null;
  }

  async lookupDetailed(
    ip: string | null | undefined,
  ): Promise<GeoLookupResult> {
    const cleanIp = ip?.trim();
    if (!cleanIp || cleanIp === 'unknown') return { status: 'failed' };
    if (isNonPublic(cleanIp)) return { status: 'skipped' };
    const cached = this.cache.get(cleanIp);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value
        ? { status: 'ok', location: cached.value }
        : { status: 'failed' };
    }

    let value = await this.fetchLocation(cleanIp);
    if (value) {
      this.lastKnown.set(cleanIp, value);
    } else {
      // Provider trouble must not turn a previously verified visitor into an
      // unknown one (or let a burst of lookups open the gate): reuse the
      // last known answer for this address.
      value = this.lastKnown.get(cleanIp) ?? null;
    }
    this.remember(cleanIp, value);
    return value ? { status: 'ok', location: value } : { status: 'failed' };
  }

  /** Lookup URL template (`{ip}` placeholder), or null when none is allowed. */
  private lookupUrl(ip: string): string | null {
    const isProd = this.config?.get<string>('NODE_ENV') === 'production';
    const configured = this.config?.get<string>('GEO_LOOKUP_URL')?.trim();
    const template = configured || (isProd ? '' : DEV_LOOKUP_URL);
    if (!template) {
      if (!this.warnedUnconfigured) {
        this.warnedUnconfigured = true;
        this.logger.error(
          'GEO_LOOKUP_URL is not set: geo checks cannot run in production',
        );
      }
      return null;
    }
    if (isProd && !template.startsWith('https://')) {
      this.logger.error('GEO_LOOKUP_URL must use https in production');
      return null;
    }
    const base = template.includes('{ip}')
      ? template.replace('{ip}', encodeURIComponent(ip))
      : `${template.replace(/\/$/, '')}/${encodeURIComponent(ip)}`;
    const url = new URL(base);
    url.searchParams.set('fields', 'status,countryCode,region');
    const key = this.config?.get<string>('GEO_LOOKUP_API_KEY')?.trim();
    if (key) url.searchParams.set('key', key);
    return url.toString();
  }

  private async fetchLocation(ip: string): Promise<GeoLocation | null> {
    try {
      const url = this.lookupUrl(ip);
      if (!url) return null;
      const res = await fetch(url, {
        signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        status?: string;
        countryCode?: string;
        region?: string;
      };
      if (data.status === 'fail' || !data.countryCode) return null;
      const countryCode = data.countryCode.toUpperCase();
      const region = data.region?.trim().toUpperCase();
      return {
        countryCode,
        regionCode: region ? `${countryCode}-${region}` : null,
      };
    } catch {
      this.logger.debug(`Geo location lookup failed for IP ${ip}`);
      return null;
    }
  }

  private remember(ip: string, value: GeoLocation | null): void {
    if (this.cache.size >= CACHE_MAX_ENTRIES) {
      // Map preserves insertion order: drop the oldest entry.
      for (const oldest of this.cache.keys()) {
        this.cache.delete(oldest);
        break;
      }
    }
    // Failed lookups are cached briefly too so a provider outage does not
    // turn every request into a 3s timeout.
    const ttl = value ? CACHE_TTL_MS : CACHE_TTL_MS / 10;
    this.cache.set(ip, { value, expiresAt: Date.now() + ttl });
  }
}

function isNonPublic(raw: string): boolean {
  const ip = raw.replace(/^::ffff:/i, '').toLowerCase();
  if (ip === '::1' || ip === '::') return true;
  if (/^(fc|fd|fe80)/.test(ip)) return true;
  const m = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(ip);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return (
    a === 127 ||
    a === 10 ||
    a === 0 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254)
  );
}
