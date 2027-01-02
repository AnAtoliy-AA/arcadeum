import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Types } from 'mongoose';
import { AuthService } from '../auth.service';
import { RefreshTokenService } from './refresh-token.service';
import { AgePolicyService } from '../../age-policy/age-policy.service';
import { MagicLink } from '../schemas/magic-link.schema';
import { User } from '../schemas/user.schema';
import { hashMagicLinkToken, MagicLinkService } from './magic-link.service';

const userId = new Types.ObjectId();

function build(opts: { user?: Record<string, unknown> | null } = {}) {
  const liveLink = {
    _id: new Types.ObjectId(),
    email: 'new@example.com',
    userId: undefined as Types.ObjectId | undefined,
  };
  const magicLinkModel = {
    findOne: jest.fn().mockResolvedValue(liveLink),
    findOneAndUpdate: jest.fn().mockResolvedValue({ _id: liveLink._id }),
    find: jest.fn().mockReturnValue({
      sort: () => ({
        skip: () => ({
          select: () => ({ lean: () => Promise.resolve([]) }),
        }),
      }),
    }),
    create: jest.fn().mockResolvedValue({}),
    updateMany: jest.fn().mockResolvedValue({}),
  };
  const found =
    opts.user === undefined
      ? null
      : opts.user && {
          id: String(userId),
          email: 'new@example.com',
          username: 'newbie',
          ...opts.user,
        };
  const userModel = {
    findOne: jest.fn().mockResolvedValue(found),
    findById: jest.fn().mockResolvedValue(found),
    exists: jest.fn().mockResolvedValue(null),
  };
  const jwt = { signAsync: jest.fn().mockResolvedValue('access') };
  const refresh = {
    deriveAccessTokenExpiration: jest.fn().mockReturnValue(new Date()),
    issueRefreshToken: jest
      .fn()
      .mockResolvedValue({ token: 'r.t', expiresAt: new Date() }),
  };
  const agePolicy = { assertRegistrationAllowed: jest.fn() };
  const authService = {
    register: jest.fn().mockImplementation(() => {
      userModel.findOne.mockResolvedValue({
        id: String(userId),
        email: 'new@example.com',
        username: 'newbie',
      });
      return Promise.resolve({});
    }),
  };
  const service = new MagicLinkService(
    magicLinkModel as never,
    userModel as never,
    jwt as never,
    refresh as never,
    agePolicy as never,
    authService as never,
  );
  return { service, magicLinkModel, userModel, agePolicy, authService };
}

describe('MagicLinkService', () => {
  it('stores only a SHA-256 hash of the token and never invalidates other links', async () => {
    const { service, magicLinkModel } = build();
    await service.requestMagicLink('Victim@Example.com');
    const stored = (
      magicLinkModel.create.mock.calls[0] as [{ token: string; email: string }]
    )[0];
    expect(stored.email).toBe('victim@example.com');
    expect(stored.token).toMatch(/^[0-9a-f]{64}$/);
    // The old behavior marked every outstanding link for the email as used.
    expect(magicLinkModel.updateMany).not.toHaveBeenCalled();
  });

  it('looks the link up by hash with $eq, so the raw token is never in the DB', async () => {
    const { service, magicLinkModel } = build({ user: {} });
    await service.verifyMagicLink('raw-token');
    expect(magicLinkModel.findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        token: { $eq: hashMagicLinkToken('raw-token') },
      }),
    );
    expect(hashMagicLinkToken('raw-token')).not.toBe('raw-token');
  });

  it('rejects a non-string or empty token without a query', async () => {
    const { service, magicLinkModel } = build();
    for (const bad of [{ $ne: null }, '', '  ', 5]) {
      await expect(
        service.verifyMagicLink(bad as never),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    }
    expect(magicLinkModel.findOne).not.toHaveBeenCalled();
  });

  it('applies the age gate to a new account BEFORE consuming the link', async () => {
    const { service, magicLinkModel, agePolicy, authService } = build();
    agePolicy.assertRegistrationAllowed.mockImplementation(() => {
      throw new BadRequestException('age required');
    });
    await expect(service.verifyMagicLink('t')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(magicLinkModel.findOneAndUpdate).not.toHaveBeenCalled();
    expect(authService.register).not.toHaveBeenCalled();
  });

  it('creates a new account through AuthService.register with the birth date', async () => {
    const { service, magicLinkModel, agePolicy, authService } = build();
    const result = await service.verifyMagicLink(
      't',
      { birthYear: 1990, birthMonth: 5 },
      '1.2.3.4',
    );
    expect(agePolicy.assertRegistrationAllowed).toHaveBeenCalledWith({
      birthYear: 1990,
      birthMonth: 5,
    });
    expect(authService.register).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'new@example.com',
        birthYear: 1990,
        birthMonth: 5,
      }),
      '1.2.3.4',
    );
    expect(
      magicLinkModel.findOneAndUpdate.mock.invocationCallOrder[0],
    ).toBeLessThan(authService.register.mock.invocationCallOrder[0]);
    expect(result.accessToken).toBe('access');
  });

  it('does not run the age gate for an existing account', async () => {
    const { service, agePolicy, authService } = build({ user: {} });
    await service.verifyMagicLink('t');
    expect(agePolicy.assertRegistrationAllowed).not.toHaveBeenCalled();
    expect(authService.register).not.toHaveBeenCalled();
  });

  it('is single use: a lost atomic claim is a 401 and creates nothing', async () => {
    const { service, magicLinkModel, authService } = build();
    magicLinkModel.findOneAndUpdate.mockResolvedValue(null);
    await expect(
      service.verifyMagicLink('t', { birthYear: 1990, birthMonth: 5 }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(magicLinkModel.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ used: false }),
      { $set: { used: true } },
    );
    expect(authService.register).not.toHaveBeenCalled();
  });
});

describe('MagicLinkService dependency injection', () => {
  it('resolves through the AuthService forwardRef (import cycle via ./services)', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        MagicLinkService,
        { provide: getModelToken(MagicLink.name), useValue: {} },
        { provide: getModelToken(User.name), useValue: {} },
        { provide: JwtService, useValue: {} },
        { provide: RefreshTokenService, useValue: {} },
        { provide: AgePolicyService, useValue: {} },
        { provide: AuthService, useValue: { register: jest.fn() } },
      ],
    }).compile();
    expect(moduleRef.get(MagicLinkService)).toBeInstanceOf(MagicLinkService);
  });
});
