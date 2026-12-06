/**
 * Every purchase endpoint must reject a missing session with 401 BEFORE any
 * other gate (geo, age policy, risk acknowledgement) or payment logic runs,
 * so clients can map 401 to "sign in" instead of a generic payment error.
 */
jest.mock('../solana/lib/solana-pay.service', () => ({
  SolanaPayService: class {},
}));
jest.mock('../solana/solana.service', () => ({ SolanaService: class {} }));

import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { AgeCapabilityGuard } from '../age-policy/age-capability.guard';
import type { AgePolicyService } from '../age-policy/age-policy.service';
import type { GuestAgeService } from '../age-policy/guest-age.service';
import { GemPurchasesController } from '../gems/controllers/gem-purchases.controller';
import { ShopController } from '../shop/shop.controller';
import { SolanaPayController } from '../solana/solana-pay.controller';
import { ArcRiskAckController } from './receipts/consent/arc-risk-ack.controller';
import { PublicTournamentsController } from '../tournaments/public-tournaments.controller';

type Ctor = abstract new (...args: never[]) => object;

function guardsOf(target: object): unknown[] {
  const guards: unknown = Reflect.getMetadata(GUARDS_METADATA, target);
  return Array.isArray(guards) ? guards : [];
}

/** Class guards run before handler guards; within each, in listed order. */
function effectiveGuards(ctor: Ctor, method: string): unknown[] {
  const handler: unknown = Reflect.get(ctor.prototype as object, method);
  if (typeof handler !== 'function') {
    throw new Error(`${ctor.name}.${method} is not a handler`);
  }
  return [...guardsOf(ctor), ...guardsOf(handler)];
}

describe('payment endpoints require a session first (401)', () => {
  it.each([
    [SolanaPayController, 'create'],
    [SolanaPayController, 'status'],
    [GemPurchasesController, 'create'],
    [GemPurchasesController, 'purchaseWithArc'],
    [ShopController, 'purchase'],
    [ShopController, 'purchaseWithWallet'],
    [ArcRiskAckController, 'status'],
    [ArcRiskAckController, 'acknowledge'],
    [PublicTournamentsController, 'register'],
  ] as const)('%p.%s runs JwtAuthGuard first', (ctor, method) => {
    const guards = effectiveGuards(ctor, method);
    expect(guards[0]).toBe(JwtAuthGuard);
  });

  it('JwtAuthGuard answers a request without a token with 401', () => {
    const guard = new JwtAuthGuard();
    const req = { headers: {}, cookies: {} };
    const ctx = {
      switchToHttp: () => ({
        getRequest: () => req,
        getResponse: () => ({}),
      }),
      getHandler: () => undefined,
      getClass: () => undefined,
    } as unknown as ExecutionContext;
    // passport-jwt with no strategy result -> handleRequest throws 401.
    expect(() => {
      guard.handleRequest(null, false, undefined, ctx);
    }).toThrow(UnauthorizedException);
  });

  it('age capability guard rejects a missing user with 401, not 403', async () => {
    const reflector = {
      getAllAndOverride: () => 'crypto',
    } as unknown as Reflector;
    const guard = new AgeCapabilityGuard(
      reflector,
      {} as AgePolicyService,
      {} as GuestAgeService,
    );
    const ctx = {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({ getRequest: () => ({}) }),
    } as unknown as ExecutionContext;
    await expect(guard.canActivate(ctx)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
