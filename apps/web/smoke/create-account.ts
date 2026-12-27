/**
 * Creates (or verifies) the dedicated smoke account. Idempotent: if the
 * credentials already log in, nothing is changed.
 *
 * Run with Node 22.6+ (type stripping), credentials from the environment:
 *
 *   SMOKE_API_URL=... SMOKE_EMAIL=... SMOKE_PASSWORD=... \
 *     node apps/web/smoke/create-account.ts
 *
 * Self-contained on purpose (no project imports) so it runs without a build.
 * It never prints credentials or tokens.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const HEADERS = {
  'content-type': 'application/json',
  'x-requested-with': 'XMLHttpRequest',
};

interface LoginResponse {
  accessToken: string;
}

function need(name: string): string {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing required environment variable ${name}`);
    process.exit(2);
  }
  return v;
}

function termsVersion(): string {
  if (process.env.SMOKE_TERMS_VERSION) return process.env.SMOKE_TERMS_VERSION;
  const file = join(import.meta.dirname, '../src/shared/legal/documents.ts');
  const match = /terms:\s*\{\s*version:\s*'([^']+)'/.exec(
    readFileSync(file, 'utf8'),
  );
  if (!match) throw new Error('Could not read the current Terms version');
  return match[1];
}

async function main(): Promise<void> {
  const api = need('SMOKE_API_URL').replace(/\/+$/, '');
  const email = need('SMOKE_EMAIL');
  const password = need('SMOKE_PASSWORD');
  const username =
    process.env.SMOKE_USERNAME ??
    `smoke_${email
      .split('@')[0]
      .replace(/[^a-z0-9]/gi, '')
      .slice(0, 14)}`;

  const login = (): Promise<Response> =>
    fetch(`${api}/auth/login`, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({ email, password }),
    });

  let res = await login();
  if (!res.ok) {
    const reg = await fetch(`${api}/auth/register`, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({
        email,
        username,
        password,
        birthYear: 1990,
        birthMonth: 1,
      }),
    });
    if (!reg.ok) {
      console.error(`Smoke account registration failed: HTTP ${reg.status}`);
      process.exit(1);
    }
    console.log('Smoke account registered.');
    res = await login();
    if (!res.ok) {
      console.error(`Smoke account login failed: HTTP ${res.status}`);
      process.exit(1);
    }
  } else {
    console.log('Smoke account already exists and logs in.');
  }

  const { accessToken } = (await res.json()) as LoginResponse;
  // Record Terms acceptance as the sign-up form would, so the re-acceptance
  // dialog never covers pages under test. Safe to repeat.
  const terms = await fetch(`${api}/legal/terms-acceptance`, {
    method: 'POST',
    headers: { ...HEADERS, authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ version: termsVersion(), source: 'signup' }),
  });
  if (!terms.ok) {
    console.error(`Terms acceptance failed: HTTP ${terms.status}`);
    process.exit(1);
  }
  console.log('Smoke account is ready.');
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
