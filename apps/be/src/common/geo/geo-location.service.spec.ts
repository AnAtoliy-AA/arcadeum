import { GeoLocationService } from './geo-location.service';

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

  it('returns null on provider failure', async () => {
    respond({ status: 'fail' });
    fetchMock.mockRejectedValueOnce(new Error('timeout'));
    const service = new GeoLocationService();
    await expect(service.lookup('3.3.3.3')).resolves.toBeNull();
    await expect(service.lookup('4.4.4.4')).resolves.toBeNull();
  });
});
