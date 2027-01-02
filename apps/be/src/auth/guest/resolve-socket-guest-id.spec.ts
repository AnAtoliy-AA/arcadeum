import { resolveSocketGuestId } from './resolve-socket-guest-id';
import { signGuestId } from './guest-id.util';

const SECRET = 'd'.repeat(40);
const ID = 'anon_0123456789abcdef';

const config = (enforce: boolean, secret = SECRET) =>
  ({
    get: (k: string) =>
      k === 'ANONYMOUS_ID_ENFORCE' ? String(enforce) : secret,
  }) as never;

describe('resolveSocketGuestId', () => {
  it('trusts the handshake id while enforcement is off (migration)', () => {
    expect(
      resolveSocketGuestId({ auth: { anonId: ID } }, 's1', config(false)),
    ).toBe(ID);
  });

  it('falls back to a per connection id without any anon id', () => {
    expect(resolveSocketGuestId({}, 's1', config(true))).toBe('guest_s1');
  });

  it('with enforcement, accepts a valid signature only', () => {
    const auth = { anonId: ID, anonSig: signGuestId(ID, SECRET) };
    expect(resolveSocketGuestId({ auth }, 's1', config(true))).toBe(ID);
    expect(
      resolveSocketGuestId({ auth: { anonId: ID } }, 's1', config(true)),
    ).toBe('guest_s1');
    expect(
      resolveSocketGuestId(
        { auth: { anonId: ID, anonSig: signGuestId(ID, 'x') } },
        's1',
        config(true),
      ),
    ).toBe('guest_s1');
  });

  it('reads the id from the query for old clients', () => {
    expect(
      resolveSocketGuestId({ query: { anonId: ID } }, 's1', config(false)),
    ).toBe(ID);
  });
});
