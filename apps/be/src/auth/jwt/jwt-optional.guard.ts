import { AuthGuard } from '@nestjs/passport';
import { ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GUEST_ID_REGEX, verifyGuestSignature } from '../guest/guest-id.util';
import type { AuthenticatedUser } from './jwt.strategy';

const ANON_ID_PREFIX_LENGTH = 5;

function normalizeHeader(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

@Injectable()
export class JwtOptionalAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly configService: ConfigService) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      await super.canActivate(context);
      return true;
    } catch {
      // Swallow authentication errors so unauthenticated requests can proceed.
      return true;
    }
  }

  override handleRequest<TUser = AuthenticatedUser | null>(
    err: unknown,
    user: AuthenticatedUser | false | null | undefined,
    info: unknown,
    context: ExecutionContext,
    status?: unknown,
  ): TUser {
    void info;
    void status;

    if (err) {
      if (err instanceof Error) {
        throw err;
      }
      throw new Error(
        typeof err === 'string'
          ? err
          : 'Authentication failed for this request.',
      );
    }
    // A blocked account is treated as a guest on public endpoints.
    if (user && !user.blocked) {
      return user as TUser;
    }

    const req = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
    }>();
    const anonId = normalizeHeader(req.headers['x-anonymous-id']);
    const anonSig = normalizeHeader(req.headers['x-anonymous-signature']);

    const secret = this.configService.get<string>('ANONYMOUS_ID_SECRET') ?? '';
    const enforce =
      secret.length > 0 &&
      this.configService.get<string>('ANONYMOUS_ID_ENFORCE') === 'true';

    // Guests are always unprivileged (role 'guest'). A valid server signature
    // only proves the id was issued by this server (`guestVerified`). While
    // old clients still send unsigned ids they keep a guest identity; with
    // ANONYMOUS_ID_ENFORCE=true an unverified id gets no identity at all.
    // An empty secret means signatures are disabled, never verified.
    const guestVerified = verifyGuestSignature(anonId, anonSig, secret);
    if (!GUEST_ID_REGEX.test(anonId) || (enforce && !guestVerified)) {
      return null as TUser;
    }

    const suffix = anonId.slice(
      ANON_ID_PREFIX_LENGTH,
      ANON_ID_PREFIX_LENGTH + 4,
    );
    return {
      userId: anonId,
      email: 'anonymous@example.com',
      username: `Anonymous #${suffix}`,
      displayName: `Anonymous #${suffix}`,
      role: 'guest',
      anonymous: true,
      guestVerified,
    } as unknown as TUser;
  }
}
