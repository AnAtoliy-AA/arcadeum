import type { JwtService } from '@nestjs/jwt';
import type { UserDocument } from '../schemas/user.schema';
import type { RefreshTokenService } from '../services/refresh-token.service';
import { issueRestrictedSession } from './restricted-session';

describe('issueRestrictedSession', () => {
  const user = {
    id: '65a000000000000000000009',
    email: 'banned@example.com',
    username: 'banned',
    isBlocked: true,
    role: 'free',
  } as unknown as UserDocument;

  it('returns an access token only, flagged restricted, with no refresh token', async () => {
    const jwt = {
      signAsync: jest.fn().mockResolvedValue('access.jwt'),
    } as unknown as JwtService;
    const refresh = {
      deriveAccessTokenExpiration: jest.fn().mockReturnValue(new Date()),
      issueRefreshToken: jest.fn(),
    } as unknown as RefreshTokenService;

    const result = await issueRestrictedSession(jwt, refresh, user);

    expect(result.restricted).toBe(true);
    expect(result.accessToken).toBe('access.jwt');
    expect(result.refreshToken).toBe('');
    expect(refresh.issueRefreshToken).not.toHaveBeenCalled();
  });

  it('keeps refusing accounts locked for being under the minimum age', async () => {
    const jwt = { signAsync: jest.fn() } as unknown as JwtService;
    const refresh = {} as unknown as RefreshTokenService;
    const child = {
      ...user,
      blockedReason: 'age_under_minimum',
    } as unknown as UserDocument;
    await expect(issueRestrictedSession(jwt, refresh, child)).rejects.toThrow(
      'Account is blocked',
    );
  });
});
