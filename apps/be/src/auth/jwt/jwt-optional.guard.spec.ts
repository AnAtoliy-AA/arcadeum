import * as crypto from 'crypto';
import type { ExecutionContext } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { JwtOptionalAuthGuard } from './jwt-optional.guard';

const ANON_ID = 'anon_0123456789abcdef';

const sign = (id: string, secret: string) =>
  crypto.createHmac('sha256', secret).update(id).digest('hex');

function resolve(secret: string | undefined, headers: Record<string, string>) {
  const config = { get: jest.fn().mockReturnValue(secret) };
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

  it('keeps the legacy user role for a validly signed id when a secret is set', () => {
    const user = resolve('server-secret', {
      'x-anonymous-id': ANON_ID,
      'x-anonymous-signature': sign(ANON_ID, 'server-secret'),
    });
    expect(user).toMatchObject({ role: 'user' });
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
