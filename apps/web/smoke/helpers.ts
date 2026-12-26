import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { readSmokeEnv } from './env';

export const AUTH_FILE = 'smoke/.auth/user.json';

const JSON_HEADERS = {
  'content-type': 'application/json',
  'x-requested-with': 'XMLHttpRequest',
};

export interface Tokens {
  accessToken: string;
}

/** Logs the smoke account in through the API and returns its access token. */
export async function apiLogin(request: APIRequestContext): Promise<Tokens> {
  const env = readSmokeEnv();
  const res = await request.post(`${env.apiUrl}/auth/login`, {
    headers: JSON_HEADERS,
    data: { email: env.email, password: env.password },
  });
  expect(res.ok(), `POST /auth/login -> ${res.status()}`).toBe(true);
  return (await res.json()) as Tokens;
}

export function authHeaders(token: string): Record<string, string> {
  return { ...JSON_HEADERS, authorization: `Bearer ${token}` };
}

export function api(path: string): string {
  return `${readSmokeEnv().apiUrl}${path}`;
}

/** Page text that must never appear: it means a value failed to render. */
export const BROKEN_TEXT = /\bNaN\b|\bundefined\b|\[object Object\]|-\d+:\d{2}/;

/** Claims the one-time level-up reward prompt if it is covering the page. */
export async function dismissLevelUp(page: Page): Promise<void> {
  const claim = page.getByRole('button', { name: /claim reward/i });
  if (await claim.isVisible().catch(() => false)) await claim.click();
}
