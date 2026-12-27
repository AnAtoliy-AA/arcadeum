import { UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import { AGE_BLOCK_REASON } from '../../age-policy/age-policy.service';
import { buildAuthUserProfile } from '../auth-helpers';
import type { UserDocument } from '../schemas/user.schema';
import type { RefreshTokenService } from '../services/refresh-token.service';
import type { AuthTokensResponse } from './types';

/**
 * Banned accounts may sign in, but only into a restricted session: a
 * short-lived access token and no refresh token, so it cannot be renewed.
 * `JwtAuthGuard` answers every route that is not marked `@AllowBlocked()`
 * with 403 ACCOUNT_RESTRICTED, which leaves the person able to read the
 * statement of reasons, file an appeal, export data and sign out (DSA Art. 17
 * and 20 need the affected person to reach their own decision).
 * Callers must have proven who the person is before calling this.
 * Accounts locked for being under the minimum age have no decision to
 * appeal and keep being refused.
 */
export async function issueRestrictedSession(
  jwt: JwtService,
  refreshTokenService: RefreshTokenService,
  user: UserDocument,
): Promise<AuthTokensResponse> {
  if (user.blockedReason === AGE_BLOCK_REASON) {
    throw new UnauthorizedException('Account is blocked');
  }
  const accessToken = await jwt.signAsync({
    sub: String(user.id),
    email: user.email,
    username: user.username,
  });
  return {
    accessToken,
    accessTokenExpiresAt:
      refreshTokenService.deriveAccessTokenExpiration(accessToken),
    refreshToken: '',
    refreshTokenExpiresAt: new Date(0),
    restricted: true,
    user: buildAuthUserProfile(user),
  };
}
