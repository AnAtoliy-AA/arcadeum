import { Reflector } from '@nestjs/core';
import {
  ForbiddenException,
  UnauthorizedException,
  type ExecutionContext,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AllowBlocked } from '../guards/allow-blocked.decorator';
import { JwtAuthGuard } from './jwt.guard';
import { JwtOptionalAuthGuard } from './jwt-optional.guard';
import { JwtStrategy, type AuthenticatedUser } from './jwt.strategy';

class Plain {
  open(): void {}
  @AllowBlocked()
  appeal(): void {}
}

function ctx(handler: () => void): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => Plain,
    switchToHttp: () => ({ getRequest: () => ({ headers: {} }) }),
  } as unknown as ExecutionContext;
}

const blocked: AuthenticatedUser = {
  userId: 'u1',
  email: 'a@b.c',
  username: 'u',
  blocked: true,
};
const healthy: AuthenticatedUser = { ...blocked, blocked: undefined };

describe('blocked accounts on authenticated requests', () => {
  const guard = new JwtAuthGuard(new Reflector());
  const plain = new Plain();

  it('answers a banned user on ordinary routes with 403 ACCOUNT_RESTRICTED', () => {
    let error: unknown;
    try {
      guard.handleRequest(null, blocked, undefined, ctx(plain.open));
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ForbiddenException);
    expect((error as ForbiddenException).getResponse()).toMatchObject({
      code: 'ACCOUNT_RESTRICTED',
      message: expect.stringContaining('appeal') as string,
    });
  });

  it('lets a banned user reach routes marked @AllowBlocked (appeal, export)', () => {
    expect(
      guard.handleRequest(null, blocked, undefined, ctx(plain.appeal)),
    ).toBe(blocked);
  });

  it('keeps serving healthy users', () => {
    expect(guard.handleRequest(null, healthy, undefined, ctx(plain.open))).toBe(
      healthy,
    );
  });

  it('still fails closed with no user at all', () => {
    expect(() =>
      guard.handleRequest(null, false, undefined, ctx(plain.open)),
    ).toThrow(UnauthorizedException);
  });

  it('optional guard treats a banned user as a guest', () => {
    const optional = new JwtOptionalAuthGuard({
      get: () => '',
    } as unknown as ConfigService);
    const result = optional.handleRequest(
      null,
      blocked,
      undefined,
      ctx(plain.open),
    );
    expect(result).toBeNull();
    expect(
      optional.handleRequest(null, healthy, undefined, ctx(plain.open)),
    ).toBe(healthy);
  });
});

describe('JwtStrategy.validate', () => {
  const config = { get: () => 'unit-test-secret-unit-test-secret' } as never;
  const payload = { sub: 'u1', email: 'a@b.c', username: 'u' };

  it('flags a blocked account so the guard can refuse it', async () => {
    const strategy = new JwtStrategy(config, {
      isBlocked: jest.fn().mockResolvedValue(true),
    } as never);
    expect(await strategy.validate(payload)).toMatchObject({
      userId: 'u1',
      blocked: true,
    });
  });

  it('does not flag healthy accounts', async () => {
    const strategy = new JwtStrategy(config, {
      isBlocked: jest.fn().mockResolvedValue(false),
    } as never);
    expect((await strategy.validate(payload)).blocked).toBeUndefined();
  });
});
