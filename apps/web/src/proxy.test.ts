import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const refreshMock = vi.fn();
vi.mock('@/shared/lib/proxy-session', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/shared/lib/proxy-session')>();
  return {
    ...actual,
    refreshSessionForRequest: (req: NextRequest) => refreshMock(req),
  };
});

import { ADMIN_NOT_FOUND_SEGMENT, proxy } from './proxy';

function req(path: string, cookie = '', extra: Record<string, string> = {}) {
  return new NextRequest(`http://localhost${path}`, {
    headers: { ...(cookie ? { cookie } : {}), ...extra },
  });
}

const rewriteTarget = (res: Response) =>
  res.headers.get('x-middleware-rewrite');

beforeEach(() => {
  refreshMock.mockReset();
  refreshMock.mockResolvedValue(null);
});

describe('proxy admin gate', () => {
  it('renders the styled 404 for anonymous admin requests', async () => {
    const res = await proxy(req('/en/admin/users'));
    expect(res.status).toBe(200);
    expect(rewriteTarget(res)).toBe(
      `http://localhost/en/${ADMIN_NOT_FOUND_SEGMENT}`,
    );
    expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
  });

  it('lets a request with an access cookie through to requireAdmin', async () => {
    const res = await proxy(req('/en/admin', 'access_token=enc'));
    expect(rewriteTarget(res)).toBeNull();
    expect(res.headers.get('x-middleware-next')).toBe('1');
  });

  it('lets an expired session through once the refresh succeeds', async () => {
    refreshMock.mockResolvedValue({
      accessToken: 'fresh',
      cookies: [
        { name: 'access_token', value: 'new', options: { maxAge: 900 } },
        { name: 'refresh_token', value: 'rot', options: { maxAge: 60 } },
      ],
    });
    const res = await proxy(req('/en/admin', 'refresh_token=old'));
    expect(rewriteTarget(res)).toBeNull();
    const setCookie = res.headers.getSetCookie().join('\n');
    expect(setCookie).toContain('access_token=new');
    expect(setCookie).toContain('refresh_token=rot');
  });

  it('falls back to not-found when the refresh fails', async () => {
    const res = await proxy(req('/en/admin', 'refresh_token=revoked'));
    expect(rewriteTarget(res)).toContain(ADMIN_NOT_FOUND_SEGMENT);
  });

  it('does not gate non-admin pages', async () => {
    const res = await proxy(req('/en/games'));
    expect(rewriteTarget(res)).toBeNull();
  });
});

describe('proxy privacy signals', () => {
  const signalsCookie = (res: Response) =>
    res.headers
      .getSetCookie()
      .find((c) => c.startsWith('arcadeum_privacy_signals='));

  it('records geo country, region and Sec-GPC for pages', async () => {
    const res = await proxy(
      req('/en/games', '', {
        'x-vercel-ip-country': 'us',
        'x-vercel-ip-country-region': 'CA',
        'sec-gpc': '1',
      }),
    );
    const cookie = signalsCookie(res);
    expect(cookie).toBeDefined();
    expect(decodeURIComponent(cookie ?? '')).toContain('c=US&r=CA&gpc=1');
    expect(cookie).not.toMatch(/max-age/i);
  });

  it('also covers the default-locale root rewrite', async () => {
    const res = await proxy(req('/', '', { 'x-vercel-ip-country': 'DE' }));
    expect(decodeURIComponent(signalsCookie(res) ?? '')).toContain('c=DE');
  });

  it('skips the write when the stored value is unchanged', async () => {
    const res = await proxy(
      req('/en/games', 'arcadeum_privacy_signals=c%3DDE', {
        'x-vercel-ip-country': 'DE',
      }),
    );
    expect(signalsCookie(res)).toBeUndefined();
  });

  it('keeps the stored country when the geo header is missing', async () => {
    const res = await proxy(
      req('/en/games', 'arcadeum_privacy_signals=c%3DUS', { 'sec-gpc': '1' }),
    );
    expect(decodeURIComponent(signalsCookie(res) ?? '')).toContain(
      'c=US&gpc=1',
    );
  });

  it('does not touch broadcast (stream) routes', async () => {
    const res = await proxy(
      req('/en/stream/abc', '', { 'x-vercel-ip-country': 'DE' }),
    );
    expect(signalsCookie(res)).toBeUndefined();
  });
});
