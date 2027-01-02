import { createHmac } from 'crypto';
import {
  mintGuestId,
  signGuestId,
  verifyGuestSignature,
  GUEST_ID_REGEX,
} from './guest-id.util';

const SECRET = 'a'.repeat(40);

describe('guest id signing', () => {
  it('mints ids the guard and age service accept', () => {
    expect(mintGuestId()).toMatch(GUEST_ID_REGEX);
  });

  it('verifies its own signature and rejects another id or key', () => {
    const id = mintGuestId();
    const sig = signGuestId(id, SECRET);
    expect(verifyGuestSignature(id, sig, SECRET)).toBe(true);
    expect(verifyGuestSignature(mintGuestId(), sig, SECRET)).toBe(false);
    expect(verifyGuestSignature(id, sig, 'b'.repeat(40))).toBe(false);
  });

  it('never verifies with an empty secret, even for a key-less HMAC', () => {
    const id = mintGuestId();
    const forged = createHmac('sha256', '').update(id).digest('hex');
    expect(verifyGuestSignature(id, forged, '')).toBe(false);
    expect(verifyGuestSignature(id, signGuestId(id, ''), '')).toBe(false);
  });

  it('is domain separated from a bare HMAC of the id', () => {
    const id = mintGuestId();
    const bare = createHmac('sha256', SECRET).update(id).digest('hex');
    expect(verifyGuestSignature(id, bare, SECRET)).toBe(false);
  });

  it('rejects malformed ids and signatures', () => {
    expect(verifyGuestSignature('nope', 'zz', SECRET)).toBe(false);
    expect(verifyGuestSignature('anon_abcd', 'abc', SECRET)).toBe(false);
  });
});
