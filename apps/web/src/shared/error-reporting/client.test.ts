import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fetchMock = vi.fn(() => Promise.resolve(new Response('{}')));

async function load(dsn: string | undefined) {
  vi.resetModules();
  if (dsn) vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', dsn);
  else vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', '');
  return import('./client');
}

describe('client error reporting', () => {
  beforeEach(() => {
    fetchMock.mockClear();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('is not configured without a DSN and never sends', async () => {
    const mod = await load(undefined);
    expect(mod.isClientErrorReportingConfigured()).toBe(false);
    mod.setClientErrorReportingAllowed(true);
    mod.reportClientError(new Error('x'));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not send until consent is granted', async () => {
    const mod = await load('https://key@errors.example.com/1');
    expect(mod.isClientErrorReportingConfigured()).toBe(true);
    mod.reportClientError(new Error('before consent'));
    expect(fetchMock).not.toHaveBeenCalled();

    mod.setClientErrorReportingAllowed(true);
    mod.reportClientError(new Error('after consent'));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('https://errors.example.com/api/1/envelope/');
    expect(String(init.body)).not.toContain('?');
  });

  it('stops sending when consent is withdrawn', async () => {
    const mod = await load('https://key@errors.example.com/1');
    mod.setClientErrorReportingAllowed(true);
    mod.setClientErrorReportingAllowed(false);
    mod.reportClientError(new Error('withdrawn'));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
