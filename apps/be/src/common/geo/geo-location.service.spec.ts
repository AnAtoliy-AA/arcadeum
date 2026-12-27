import type { ConfigService } from '@nestjs/config';
import { GeoLocationService } from './geo-location.service';

const cfg = (env: Record<string, string>) =>
  ({ get: (k: string) => env[k] }) as unknown as ConfigService;

describe('GeoLocationService', () => {
  const fetchMock = jest.fn();
  const realFetch = global.fetch;

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  afterAll(() => {
    global.fetch = realFetch;
  });

  /** The URL of the nth fetch call, typed so lint can follow the access. */
  const calledUrl = (index = 0): string =>
    String((fetchMock.mock.calls as unknown[][])[index][0]);

  const respond = (body: Record<string, unknown>, ok = true) =>
    fetchMock.mockResolvedValueOnce({ ok, json: () => Promise.resolve(body) });

  it('returns upper-case country and an ISO 3166-2 region code', async () => {
    respond({ status: 'success', countryCode: 'ua', region: '43' });
    await expect(new GeoLocationService().lookup('1.1.1.1')).resolves.toEqual({
      countryCode: 'UA',
      regionCode: 'UA-43',
    });
  });

  it('caches lookups per IP', async () => {
    respond({ status: 'success', countryCode: 'DE', region: 'BE' });
    const service = new GeoLocationService();
    await service.lookup('2.2.2.2');
    await service.lookup('2.2.2.2');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns null for loopback and unknown IPs without calling out', async () => {
    const service = new GeoLocationService();
    await expect(service.lookup('::1')).resolves.toBeNull();
    await expect(service.lookup('unknown')).resolves.toBeNull();
    await expect(service.lookup(undefined)).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('classifies private ranges as skipped and missing IPs as failed', async () => {
    const service = new GeoLocationService();
    for (const ip of [
      '10.0.0.5',
      '192.168.1.2',
      '172.20.0.1',
      '::ffff:127.0.0.1',
    ]) {
      await expect(service.lookupDetailed(ip)).resolves.toEqual({
        status: 'skipped',
      });
    }
    await expect(service.lookupDetailed('unknown')).resolves.toEqual({
      status: 'failed',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('serves the last known answer when the provider later fails', async () => {
    const service = new GeoLocationService();
    const now = jest.spyOn(Date, 'now');
    now.mockReturnValue(0);
    respond({ status: 'success', countryCode: 'DE', region: 'BE' });
    await service.lookup('5.5.5.5');
    now.mockReturnValue(60 * 60_000); // cache expired
    fetchMock.mockRejectedValueOnce(new Error('429'));
    await expect(service.lookup('5.5.5.5')).resolves.toEqual({
      countryCode: 'DE',
      regionCode: 'DE-BE',
    });
    now.mockRestore();
  });

  it('uses the configured HTTPS provider and api key', async () => {
    respond({ status: 'success', countryCode: 'FR' });
    const service = new GeoLocationService(
      cfg({
        NODE_ENV: 'production',
        GEO_LOOKUP_URL: 'https://geo.example.test/json/{ip}',
        GEO_LOOKUP_API_KEY: 'k1',
      }),
    );
    await service.lookup('6.6.6.6');
    const url = calledUrl();
    expect(url.startsWith('https://geo.example.test/json/6.6.6.6?')).toBe(true);
    expect(url).toContain('key=k1');
  });

  it('never calls the plain HTTP default in production', async () => {
    const service = new GeoLocationService(cfg({ NODE_ENV: 'production' }));
    await expect(service.lookupDetailed('7.7.7.7')).resolves.toEqual({
      status: 'failed',
    });
    const http = new GeoLocationService(
      cfg({ NODE_ENV: 'production', GEO_LOOKUP_URL: 'http://geo.test/{ip}' }),
    );
    await expect(http.lookupDetailed('8.8.8.8')).resolves.toEqual({
      status: 'failed',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps the ip-api default outside production', async () => {
    respond({ status: 'success', countryCode: 'DE' });
    await new GeoLocationService(cfg({})).lookup('9.9.9.9');
    expect(calledUrl()).toMatch(/^http:\/\/ip-api\.com\/json\/9\.9\.9\.9\?/);
  });

  it('returns null on provider failure', async () => {
    respond({ status: 'fail' });
    fetchMock.mockRejectedValueOnce(new Error('timeout'));
    const service = new GeoLocationService();
    await expect(service.lookup('3.3.3.3')).resolves.toBeNull();
    await expect(service.lookup('4.4.4.4')).resolves.toBeNull();
  });
});
