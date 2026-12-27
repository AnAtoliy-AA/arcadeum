import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

async function build(isBlocked: boolean) {
  const passwordHash = await bcrypt.hash('right-password', 4);
  const user = {
    id: '65a000000000000000000009',
    email: 'banned@example.com',
    username: 'banned',
    usernameNormalized: 'banned',
    emailBlindIndex: 'idx',
    emailEncrypted: 'enc',
    role: 'free',
    passwordHash,
    isBlocked,
  };
  const refreshTokenService = {
    deriveAccessTokenExpiration: jest.fn().mockReturnValue(new Date()),
    issueRefreshToken: jest.fn().mockResolvedValue({
      token: 'refresh',
      expiresAt: new Date(Date.now() + 1000),
    }),
  };
  const lockout = {
    isLocked: jest.fn().mockResolvedValue(false),
    recordFailure: jest.fn(),
    recordSuccess: jest.fn(),
  };
  const service = Object.create(AuthService.prototype) as AuthService;
  Object.assign(service, {
    userModel: { findOne: jest.fn().mockResolvedValue(user) },
    dataSegregation: { computeEmailBlindIndex: () => 'idx' },
    lockoutService: lockout,
    jwt: { signAsync: jest.fn().mockResolvedValue('access.jwt') },
    refreshTokenService,
  });
  return { service, refreshTokenService, lockout };
}

describe('AuthService.login for banned accounts', () => {
  it('does not reveal the ban to someone with the wrong password', async () => {
    const { service } = await build(true);
    await expect(
      service.login({ email: 'banned@example.com', password: 'nope' }),
    ).rejects.toThrow(new UnauthorizedException('Invalid credentials'));
  });

  it('gives the right password a restricted session without a refresh token', async () => {
    const { service, refreshTokenService } = await build(true);
    const result = await service.login({
      email: 'banned@example.com',
      password: 'right-password',
    });
    expect(result).toMatchObject({ restricted: true, refreshToken: '' });
    expect(refreshTokenService.issueRefreshToken).not.toHaveBeenCalled();
  });

  it('keeps normal sessions for healthy accounts', async () => {
    const { service } = await build(false);
    const result = await service.login({
      email: 'banned@example.com',
      password: 'right-password',
    });
    expect(result.restricted).toBeUndefined();
    expect(result.refreshToken).toBe('refresh');
  });
});
