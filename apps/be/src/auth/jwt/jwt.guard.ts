import { AuthGuard } from '@nestjs/passport';
import {
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Optional,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ALLOW_BLOCKED_KEY } from '../guards/allow-blocked.decorator';
import type { AuthenticatedUser } from './jwt.strategy';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(@Optional() private readonly reflector?: Reflector) {
    super();
  }

  override handleRequest<TUser = AuthenticatedUser>(
    err: unknown,
    user: AuthenticatedUser | false | null | undefined,
    info: unknown,
    context: ExecutionContext,
    status?: unknown,
  ): TUser {
    const authed = super.handleRequest<AuthenticatedUser>(
      err,
      user,
      info,
      context,
      status,
    );
    if (authed?.blocked && !this.allowsBlocked(context)) {
      throw new ForbiddenException({
        code: 'ACCOUNT_RESTRICTED',
        message:
          'Your account is restricted. You can read the reasons and appeal the decision, but nothing else.',
      });
    }
    return authed as unknown as TUser;
  }

  private allowsBlocked(context: ExecutionContext): boolean {
    return (
      this.reflector?.getAllAndOverride<boolean | undefined>(
        ALLOW_BLOCKED_KEY,
        [context.getHandler(), context.getClass()],
      ) === true
    );
  }
}
