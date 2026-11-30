import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AgeCapabilityGuard } from './age-capability.guard';
import type { AgePolicyService } from './age-policy.service';
import type { GuestAgeService } from './guest-age.service';
import { AgeRestrictedException } from './age-restricted.exception';
import { AgePolicyController } from './age-policy.controller';

function ctx(user: { userId?: string } | undefined): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe('AgeCapabilityGuard', () => {
  const reflector = { getAllAndOverride: jest.fn() } as unknown as Reflector & {
    getAllAndOverride: jest.Mock;
  };
  const policy = { assertCan: jest.fn() };
  const guests = { assertCan: jest.fn() };
  const guard = new AgeCapabilityGuard(
    reflector,
    policy as unknown as AgePolicyService,
    guests as unknown as GuestAgeService,
  );

  beforeEach(() => jest.clearAllMocks());

  it('passes when no capability is required', async () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    await expect(guard.canActivate(ctx(undefined))).resolves.toBe(true);
  });

  it('rejects missing users with 401', async () => {
    reflector.getAllAndOverride.mockReturnValue('purchases');
    await expect(guard.canActivate(ctx(undefined))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('checks registered users against the policy', async () => {
    reflector.getAllAndOverride.mockReturnValue('purchases');
    policy.assertCan.mockRejectedValue(
      new AgeRestrictedException('purchases', 'undeclared'),
    );
    await expect(
      guard.canActivate(ctx({ userId: '665f1a000000000000000001' })),
    ).rejects.toBeInstanceOf(AgeRestrictedException);
    expect(policy.assertCan).toHaveBeenCalledWith(
      '665f1a000000000000000001',
      'purchases',
    );
  });

  it('checks guests against the guest confirmation', async () => {
    reflector.getAllAndOverride.mockReturnValue('chat_public');
    guests.assertCan.mockResolvedValue(undefined);
    await expect(
      guard.canActivate(ctx({ userId: 'anon_abcd-1234' })),
    ).resolves.toBe(true);
    expect(guests.assertCan).toHaveBeenCalledWith(
      'anon_abcd-1234',
      'chat_public',
    );
    expect(policy.assertCan).not.toHaveBeenCalled();
  });

  it('exception carries capability and band for clients', () => {
    const e = new AgeRestrictedException('crypto', 'minor');
    expect(e.getStatus()).toBe(403);
    expect(e.getResponse()).toEqual({
      message: 'age_restricted',
      capability: 'crypto',
      band: 'minor',
    });
  });
});

describe('AgePolicyController', () => {
  const policy = {
    getConfig: jest.fn(() => ({
      mode: 'adults_only',
      requireAtRegistration: true,
    })),
    getMinimumAge: jest.fn(() => 18),
    getStatus: jest.fn(),
    declare: jest.fn(),
  };
  const guests = { getStatus: jest.fn(), confirm: jest.fn() };
  const controller = new AgePolicyController(
    policy as unknown as AgePolicyService,
    guests as unknown as GuestAgeService,
  );

  it('exposes the public policy', () => {
    expect(controller.getPolicy()).toEqual({
      mode: 'adults_only',
      minimumAge: 18,
      requireAtRegistration: true,
    });
  });

  it('declaration requires a registered user', async () => {
    expect(() =>
      controller.declare(
        { user: { userId: 'anon_abcd-1234', email: '', username: '' } },
        { birthYear: 1990, birthMonth: 1 },
      ),
    ).toThrow(UnauthorizedException);
    policy.declare.mockResolvedValue({ band: 'adult' });
    await expect(
      controller.declare(
        { user: { userId: 'u1', email: '', username: '' } },
        { birthYear: 1990, birthMonth: 1 },
      ),
    ).resolves.toEqual({ band: 'adult' });
  });

  it('guest endpoints require an anonymous id', async () => {
    expect(() => controller.getGuest({ user: null })).toThrow(
      UnauthorizedException,
    );
    guests.confirm.mockResolvedValue({ band: 'adult' });
    await expect(
      controller.confirmGuest(
        { user: { userId: 'anon_abcd-1234', email: '', username: '' } },
        { birthYear: 1990, birthMonth: 1 },
      ),
    ).resolves.toEqual({ band: 'adult' });
  });
});
