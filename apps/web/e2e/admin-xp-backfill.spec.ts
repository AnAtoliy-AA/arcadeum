import { test, expect } from '@playwright/test';

test.describe('/admin/xp-backfill', () => {
  test('unauthenticated page access returns 404', async ({ request }) => {
    const res = await request.get('/en/admin/xp-backfill');
    expect(res.status()).toBe(404);
  });
});
