import { Injectable, Logger } from '@nestjs/common';

const IP_API_URL = 'http://ip-api.com/json/';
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
 * Country + region lookup for compliance checks (sanctions, crypto
 * restrictions). Results are cached in memory so a checkout burst does not
 * exhaust the provider's rate limit. Never throws: a failed lookup is null.
 */
@Injectable()
export class GeoLocationService {
  private readonly logger = new Logger(GeoLocationService.name);
  private readonly cache = new Map<string, CacheEntry>();

  async lookup(ip: string | null | undefined): Promise<GeoLocation | null> {
    const cleanIp = ip?.trim();
    if (!cleanIp || cleanIp === 'unknown' || isLoopback(cleanIp)) {
      return null;
    }
    const cached = this.cache.get(cleanIp);
    if (cached && cached.expiresAt > Date.now()) return cached.value;

    const value = await this.fetchLocation(cleanIp);
    this.remember(cleanIp, value);
    return value;
  }

  private async fetchLocation(ip: string): Promise<GeoLocation | null> {
    try {
      const res = await fetch(
        `${IP_API_URL}${encodeURIComponent(ip)}?fields=status,countryCode,region`,
        { signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS) },
      );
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

function isLoopback(ip: string): boolean {
  return ip === '::1' || ip === '127.0.0.1' || ip === '::ffff:127.0.0.1';
}
