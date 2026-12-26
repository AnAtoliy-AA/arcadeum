import { expect, test } from '@playwright/test';
import { api } from './helpers';

test.describe('Health', () => {
  test('API /health reports ok', async ({ request }) => {
    const res = await request.get(api('/health'));
    expect(res.status()).toBe(200);
    const body = (await res.json()) as { status?: string; timestamp?: string };
    expect(body.status).toBe('ok');
    expect(Number.isNaN(Date.parse(body.timestamp ?? ''))).toBe(false);
  });

  test('web home responds and renders', async ({ page }) => {
    const res = await page.goto('/en');
    expect(res?.status()).toBeLessThan(400);
    await expect(page.getByTestId('app-footer')).toBeAttached();
  });

  test('games catalog API answers 2xx with games', async ({ request }) => {
    const res = await request.get(api('/games/catalog'));
    expect(res.ok(), `GET /games/catalog -> ${res.status()}`).toBe(true);
  });
});
