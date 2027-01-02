import type { ExecutionContext } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { JwtOptionalAuthGuard } from './jwt-optional.guard';
import { signGuestId } from '../guest/guest-id.util';

const ANON_ID = 'anon_0123456789abcdef';

const sign = signGuestId;

function resolve(
  secret: string | undefined,
  headers: Record<string, string>,
  enforce = false,
) {
  const config = {
    get: jest.fn((key: string) =>
      key === 'ANONYMOUS_ID_ENFORCE' ? String(enforce) : secret,
    ),
  };
  const guard = new JwtOptionalAuthGuard(config as unknown as ConfigService);
  const context = {
    switchToHttp: () => ({ getRequest: () => ({ headers }) }),
  } as unknown as ExecutionContext;
  return guard.handleRequest<{ role: string; userId: string } | null>(
    null,
    false,
    undefined,
    context,
  );
}

describe('JwtOptionalAuthGuard anonymous identities', () => {
  it('gives an unsigned anon id the guest role', () => {
    const user = resolve('server-secret', { 'x-anonymous-id': ANON_ID });
    expect(user).toMatchObject({ userId: ANON_ID, role: 'guest' });
  });

  it('does not upgrade a signature forged with the empty key when no secret is configured', () => {
    for (const secret of [undefined, '']) {
      const user = resolve(secret, {
        'x-anonymous-id': ANON_ID,
        'x-anonymous-signature': sign(ANON_ID, ''),
      });
      expect(user).toMatchObject({ userId: ANON_ID, role: 'guest' });
    }
  });

  it('marks a server signed id verified but never gives it a user role', () => {
    const user = resolve('server-secret', {
      'x-anonymous-id': ANON_ID,
      'x-anonymous-signature': sign(ANON_ID, 'server-secret'),
    });
    expect(user).toMatchObject({ role: 'guest', guestVerified: true });
  });

  it('marks an unsigned id as not verified', () => {
    const user = resolve('server-secret', { 'x-anonymous-id': ANON_ID });
    expect(user).toMatchObject({ role: 'guest', guestVerified: false });
  });

  it('with enforcement on, drops unsigned and forged ids but keeps signed ones', () => {
    expect(
      resolve('server-secret', { 'x-anonymous-id': ANON_ID }, true),
    ).toBeNull();
    expect(
      resolve(
        'server-secret',
        {
          'x-anonymous-id': ANON_ID,
          'x-anonymous-signature': sign(ANON_ID, 'other'),
        },
        true,
      ),
    ).toBeNull();
    expect(
      resolve(
        'server-secret',
        {
          'x-anonymous-id': ANON_ID,
          'x-anonymous-signature': sign(ANON_ID, 'server-secret'),
        },
        true,
      ),
    ).toMatchObject({ userId: ANON_ID, guestVerified: true });
  });

  it('enforcement is inert without a secret (dev and test keep working)', () => {
    expect(resolve('', { 'x-anonymous-id': ANON_ID }, true)).toMatchObject({
      userId: ANON_ID,
    });
  });

  it('rejects a signature made with the wrong key', () => {
    const user = resolve('server-secret', {
      'x-anonymous-id': ANON_ID,
      'x-anonymous-signature': sign(ANON_ID, 'other'),
    });
    expect(user).toMatchObject({ role: 'guest' });
  });

  it('returns no identity for a malformed id', () => {
    expect(resolve('s', { 'x-anonymous-id': 'not-an-anon-id' })).toBeNull();
  });
});
