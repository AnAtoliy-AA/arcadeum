/**
 * Environment contract for the staging smoke suite. Nothing is hardcoded:
 * every URL and credential comes from the environment (GitHub Actions
 * secrets in CI, a local shell or .env file when run by hand).
 */

export interface SmokeEnv {
  /** Web origin under test, e.g. https://staging.example.com */
  baseUrl: string;
  /** Backend origin (no trailing slash), e.g. https://api-staging.example.com */
  apiUrl: string;
  /** Dedicated smoke account credentials. */
  email: string;
  password: string;
  username: string;
}

const REQUIRED = [
  'SMOKE_BASE_URL',
  'SMOKE_API_URL',
  'SMOKE_EMAIL',
  'SMOKE_PASSWORD',
] as const;

export function readSmokeEnv(): SmokeEnv {
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(
      `Smoke suite is missing required environment variables: ${missing.join(', ')}. ` +
        'See docs/TESTING_AND_MONITORING.md (Staging smoke suite).',
    );
  }
  const email = process.env.SMOKE_EMAIL as string;
  return {
    baseUrl: (process.env.SMOKE_BASE_URL as string).replace(/\/+$/, ''),
    apiUrl: (process.env.SMOKE_API_URL as string).replace(/\/+$/, ''),
    email,
    password: process.env.SMOKE_PASSWORD as string,
    username:
      process.env.SMOKE_USERNAME ??
      `smoke_${email
        .split('@')[0]
        .replace(/[^a-z0-9]/gi, '')
        .slice(0, 14)}`,
  };
}
