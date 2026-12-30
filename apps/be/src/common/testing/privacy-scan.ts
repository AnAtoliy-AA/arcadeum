/**
 * Test helper: walks any JSON-like response and reports e-mail shaped strings
 * and keys that must never reach someone other than the owner or an admin.
 */
const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

const PRIVATE_KEYS = new Set(
  [
    'passwordHash',
    'password',
    'emailEncrypted',
    'emailBlindIndex',
    'googleId',
    'appleId',
    'discordId',
    'oauthProviderId',
    'phone',
    'phoneNumber',
    'birthMonth',
    'birthYear',
    'birthDate',
    'ip',
    'ipAddress',
    'lastIp',
    'blockedReasonEncrypted',
    'blockedReason',
    'blockedAt',
    'refreshToken',
    'accessToken',
    'blockedUsers',
    'stripeCustomerId',
  ].map((k) => k.toLowerCase()),
);

export interface PrivacyViolation {
  path: string;
  reason: 'email-shaped-string' | 'private-key';
}

/** `allowEmailKeys`: keys whose value is allowed to be null only (always scanned for values). */
export function scanForPrivateData(
  value: unknown,
  path = '$',
  out: PrivacyViolation[] = [],
): PrivacyViolation[] {
  if (typeof value === 'string') {
    if (EMAIL_PATTERN.test(value)) {
      out.push({ path, reason: 'email-shaped-string' });
    }
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => scanForPrivateData(item, `${path}[${i}]`, out));
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (PRIVATE_KEYS.has(key.toLowerCase()) && child != null) {
        out.push({ path: `${path}.${key}`, reason: 'private-key' });
      }
      scanForPrivateData(child, `${path}.${key}`, out);
    }
  }
  return out;
}

export function expectNoPrivateData(value: unknown): void {
  expect(scanForPrivateData(JSON.parse(JSON.stringify(value)))).toEqual([]);
}
