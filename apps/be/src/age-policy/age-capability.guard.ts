import {
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  applyDecorators,
  UseGuards,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AgePolicyService } from './age-policy.service';
import { GuestAgeService, isGuestId } from './guest-age.service';
import type { AgeCapability } from './lib/age-policy.types';

export const AGE_CAPABILITY_KEY = 'age-policy:capability';

interface RequestUser {
  userId?: string;
}

/**
 * Enforces an age capability on an HTTP route. Must run after the JWT
 * guard (`@UseGuards(JwtAuthGuard)` or `JwtOptionalAuthGuard`) so
 * `req.user` is set. Anonymous guest ids are checked against the guest
 * confirmation; missing users are rejected with 401.
 */
@Injectable()
export class AgeCapabilityGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly policy: AgePolicyService,
    private readonly guests: GuestAgeService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const capability = this.reflector.getAllAndOverride<
      AgeCapability | undefined
    >(AGE_CAPABILITY_KEY, [context.getHandler(), context.getClass()]);
    if (!capability) return true;
    const req = context.switchToHttp().getRequest<{ user?: RequestUser }>();
    const userId = req.user?.userId;
    if (!userId) throw new UnauthorizedException();
    if (isGuestId(userId)) {
      await this.guests.assertCan(userId, capability);
    } else {
      await this.policy.assertCan(userId, capability);
    }
    return true;
  }
}

/**
 * `@RequireAgeCapability('purchases')` on a controller or handler that is
 * already behind the JWT guard. Applies AgeCapabilityGuard for you.
 */
export function RequireAgeCapability(capability: AgeCapability) {
  return applyDecorators(
    SetMetadata(AGE_CAPABILITY_KEY, capability),
    UseGuards(AgeCapabilityGuard),
  );
}
