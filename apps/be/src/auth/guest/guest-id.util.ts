import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

/** Guest ids are `anon_` plus hex (and dashes for old UUID style ids). */
export const GUEST_ID_REGEX = /^anon_[0-9a-f-]{4,64}$/;
export const GUEST_SIGNATURE_REGEX = /^[0-9a-f]{64}$/;
/** Production needs a secret at least this long (see env-validator). */
export const MIN_GUEST_SECRET_LENGTH = 32;

/** Domain separated so a guest signature can never be replayed elsewhere. */
const DOMAIN = 'arcadeum:guest-id:v1:';

export function mintGuestId(): string {
  return `anon_${randomBytes(16).toString('hex')}`;
}

export function signGuestId(id: string, secret: string): string {
  return createHmac('sha256', secret).update(`${DOMAIN}${id}`).digest('hex');
}

/**
 * Constant time check. An empty secret means "signatures disabled" and never
 * verifies: an HMAC with an empty key is computable by anyone.
 */
export function verifyGuestSignature(
  id: string,
  signature: string,
  secret: string,
): boolean {
  if (!secret || !GUEST_ID_REGEX.test(id)) return false;
  if (!GUEST_SIGNATURE_REGEX.test(signature)) return false;
  const expected = Buffer.from(signGuestId(id, secret), 'hex');
  const given = Buffer.from(signature, 'hex');
  return expected.length === given.length && timingSafeEqual(expected, given);
}
