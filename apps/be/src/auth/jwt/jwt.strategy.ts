import { Injectable, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import type { Request } from 'express';
import { resolveCookieNames } from '../lib/cookie-domain';
import { resolveJwtSecret } from '../../common/utils/jwt-secret.util';
import {
  cookieCipherKey,
  decryptTokenCookie,
} from '../../common/utils/token-cookie-cipher.util';
import { AccountStatusService } from '../sessions/account-status.service';

interface JwtPayload {
  sub: string;
  email: string;
  username: string;
}

export interface AuthenticatedUser {
  userId: string;
  email: string;
  username: string;
  /** Set when the account is banned, suspended, age-locked or removed. */
  blocked?: boolean;
}

function headerValue(
  req: { headers: Record<string, string | string[] | undefined> },
  name: string,
): string | undefined {
  const v = req.headers[name];
  return Array.isArray(v) ? v[0] : v;
}

export function extractJwtFromRequest(
  req: {
    headers: Record<string, string | string[] | undefined>;
    cookies?: Record<string, string>;
    get?: (name: string) => string | undefined;
  },
  cookieKey: Buffer,
): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    // The web SSR layer forwards the httpOnly cookie value as a Bearer
    // token, so after ARC-914 that value can be AES-encrypted ciphertext.
    // Accept both plain JWTs and encrypted cookie values; a plain JWT
    // fails the GCM auth tag and falls through to the raw value.
    return decryptTokenCookie(token, cookieKey) ?? token;
  }
  const cookie =
    req.cookies?.[
      resolveCookieNames({ get: (n) => req.get?.(n) ?? headerValue(req, n) })
        .access
    ];
  if (cookie) {
    // Pre-encryption cookies are accepted as-is so existing sessions
    // survive the deploy; they are re-encrypted on the next refresh.
    return decryptTokenCookie(cookie, cookieKey) ?? cookie;
  }
  return null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @Optional() private readonly accountStatus?: AccountStatusService,
  ) {
    const jwtSecret = resolveJwtSecret(configService);
    const cookieKey = cookieCipherKey(jwtSecret);
    super({
      jwtFromRequest: (req: Request) => extractJwtFromRequest(req, cookieKey),
      secretOrKey: jwtSecret,
      ignoreExpiration: false,
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user: AuthenticatedUser = {
      userId: payload.sub,
      email: payload.email,
      username: payload.username,
    };
    // A ban must end open sessions: the token itself stays valid until it
    // expires, so the account status is checked (cached) on every request.
    if (await this.accountStatus?.isBlocked(payload.sub)) {
      user.blocked = true;
    }
    return user;
  }
}
