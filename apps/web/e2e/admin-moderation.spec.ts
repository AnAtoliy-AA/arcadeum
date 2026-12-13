import { test as base, expect } from '@playwright/test';

/**
 * Admin moderation queue.
 *
 * Infrastructure note: /admin/moderation is a Server Component gated by
 * `requireAdmin()`, which runs in the Next.js Node process, so `page.route()`
 * cannot mock it (same limit as admin-stream.spec.ts). The interactive admin
 * UI (queue, detail, actions, appeals, filter settings) is covered by the
 * Vitest tests in src/features/admin-moderation. Here we cover what an HTTP
 * client can see against the live backend.
 */

const BE = `http://127.0.0.1:${process.env.BE_PORT ?? '4000'}`;
const DENIED = [401, 403];
const XHR = { 'X-Requested-With': 'XMLHttpRequest' };

base.describe('moderation admin API is never public (live backend)', () => {
  const adminRoutes: [string, string][] = [
    ['GET', '/admin/moderation/reports'],
    ['GET', '/admin/moderation/reports/0123456789abcdef01234567'],
    ['POST', '/admin/moderation/reports/0123456789abcdef01234567/action'],
    ['POST', '/admin/moderation/reports/0123456789abcdef01234567/notes'],
    ['GET', '/admin/moderation/decisions'],
    ['POST', '/admin/moderation/decisions/x/appeal-resolution'],
    ['POST', '/admin/moderation/decisions/x/lift'],
    ['GET', '/admin/moderation/audit'],
    ['GET', '/admin/moderation/settings'],
    ['PUT', '/admin/moderation/settings'],
  ];
  for (const [method, path] of adminRoutes) {
    base(`${method} ${path} rejects anonymous callers`, async ({ request }) => {
      const res = await request.fetch(`${BE}${path}`, {
        method,
        headers: XHR,
        data: method === 'GET' ? undefined : {},
      });
      expect(DENIED).toContain(res.status());
    });
  }

  const userRoutes: [string, string][] = [
    ['POST', '/moderation/reports'],
    ['GET', '/moderation/reports/mine'],
    ['GET', '/moderation/decisions'],
    ['POST', '/moderation/decisions/x/appeal'],
  ];
  for (const [method, path] of userRoutes) {
    base(`${method} ${path} needs a signed-in user`, async ({ request }) => {
      const res = await request.fetch(`${BE}${path}`, {
        method,
        headers: XHR,
        data: method === 'GET' ? undefined : {},
      });
      expect(DENIED).toContain(res.status());
    });
  }

  base('unknown notice references are not found', async ({ request }) => {
    const res = await request.get(`${BE}/moderation/notices/N-ZZZZZZZZ`, {
      headers: XHR,
    });
    expect(res.status()).toBe(404);
  });
});

base.describe('/admin/moderation page access', () => {
  base('is not found for an anonymous request', async ({ request }) => {
    const res = await request.get('/en/admin/moderation');
    expect(res.status()).toBe(404);
  });

  base('is not listed in the sitemap', async ({ request }) => {
    const sitemap = await request.get('/sitemap.xml');
    expect(await sitemap.text()).not.toMatch(/\/admin\/moderation/);
  });
});
