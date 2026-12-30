import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { BCRYPT_SALT_ROUNDS } from '../common/constants/bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { OAuthLoginDto } from './dtos/oauth-login.dto';
import {
  OAuthClientService,
  RefreshTokenService,
  GoogleOAuthService,
  AppleOAuthService,
  DiscordOAuthService,
  UserDataSegregationService,
} from './services';
import { LoginLockoutService } from './services/login-lockout.service';
import { buildAuthUserProfile, ensureUserUsername } from './auth-helpers';
import type {
  AuthUserProfile,
  AuthTokensResponse,
  OAuthTokenResponse,
} from './lib/types';
import { issueRestrictedSession } from './lib/restricted-session';
import {
  searchUsers,
  type UserSearchParams,
  type UserSearchResult,
} from './lib/user-search';
import { ReferralService } from '../referrals/referral.service';
import { InventoryService } from '../shop/services/inventory.service';
import { SignupRewardService } from './services';
import { ModuleRef } from '@nestjs/core';
import { GeoLookupService } from '../common/geo/geo-lookup.service';
import {
  Friendship,
  FriendshipDocument,
} from '../friends/schemas/friendship.schema';
import { AuthOAuthHandler } from './auth-oauth.handler';
import { AgePolicyService } from '../age-policy/age-policy.service';
import {
  loadPublicProfile,
  toPrivateProfile,
  type PublicProfile,
} from './lib/public-profile';

export type {
  OAuthTokenResponse,
  AuthUserProfile,
  AuthTokensResponse,
} from './lib/types';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Friendship.name)
    private readonly friendshipModel: Model<FriendshipDocument>,
    private readonly jwt: JwtService,
    private readonly oauthClient: OAuthClientService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly googleOAuth: GoogleOAuthService,
    private readonly appleOAuth: AppleOAuthService,
    private readonly discordOAuth: DiscordOAuthService,
    @Inject(forwardRef(() => ReferralService))
    private readonly referralService: ReferralService,
    private readonly signupReward: SignupRewardService,
    private readonly moduleRef: ModuleRef,
    private readonly lockoutService: LoginLockoutService,
    private readonly geoLookup: GeoLookupService,
    private readonly dataSegregation: UserDataSegregationService,
    private readonly agePolicy: AgePolicyService,
  ) {}

  private async grantStarterItems(userId: string): Promise<void> {
    try {
      const inv = this.moduleRef.get(InventoryService, { strict: false });
      await inv.grantStarter(userId);
    } catch {
      // ShopInventoryBootstrap is the safety net.
    }
  }

  /**
   * Best-effort: resolve the country from the request IP and persist it on
   * the user so the leaderboard can show a real flag/region. Never blocks
   * or fails the auth flow — failures are swallowed.
   */
  private async attachCountryFromIp(
    userId: string,
    ip: string | null | undefined,
  ): Promise<void> {
    if (!ip) return;
    try {
      const countryCode = await this.geoLookup.getCountry(ip);
      if (!countryCode) return;
      await this.userModel.updateOne(
        { _id: userId },
        { $set: { countryCode } },
      );
    } catch {
      // Non-critical
    }
  }

  async exchangeCode(params: {
    code: string;
    codeVerifier?: string;
    redirectUri?: string;
    requestOrigin?: string;
  }): Promise<OAuthTokenResponse> {
    return this.googleOAuth.exchangeCode(params);
  }

  async register(
    data: RegisterDto,
    ip?: string | null,
  ): Promise<AuthUserProfile> {
    const email = data.email.toLowerCase();
    const username = data.username.trim();
    const usernameNormalized = username.toLowerCase();

    const emailBlindIndex = this.dataSegregation.computeEmailBlindIndex(email);
    const [existingEmail, existingUsername] = await Promise.all([
      this.userModel.exists({
        $or: [{ emailBlindIndex }, { email }],
      }),
      this.userModel.exists({ usernameNormalized }),
    ]);

    if (existingEmail) {
      throw new ConflictException('Email already registered');
    }

    if (existingUsername) {
      throw new ConflictException('Username already taken');
    }

    // Age gate before anything is stored: an under-minimum attempt leaves
    // no account and no birth date behind.
    const dob = { birthYear: data.birthYear, birthMonth: data.birthMonth };
    this.agePolicy.assertRegistrationAllowed(dob);

    const passwordHash = await bcrypt.hash(data.password, BCRYPT_SALT_ROUNDS);
    const { emailEncrypted } = this.dataSegregation.encryptEmail(email);
    const created = await this.userModel.create({
      email,
      emailEncrypted,
      emailBlindIndex,
      passwordHash,
      username,
      usernameNormalized,
    });

    await this.dataSegregation.provisionSegregatedUserData({
      userId: (created as UserDocument).id,
      email,
      passwordHash,
      username,
    });

    await this.agePolicy.recordRegistration((created as UserDocument).id, dob);

    if (data.referralCode) {
      try {
        const referrerId = await this.referralService.trackReferral(
          data.referralCode,
          (created as UserDocument).id,
        );
        if (referrerId) {
          await this.friendshipModel.create({
            requesterId: new Types.ObjectId(referrerId),
            addresseeId: new Types.ObjectId((created as UserDocument).id),
            status: 'accepted',
          });
        }
      } catch {
        // Non-critical
      }
    }

    await this.grantStarterItems((created as UserDocument).id);
    await this.signupReward.grant((created as UserDocument).id);

    void this.attachCountryFromIp((created as UserDocument).id, ip);

    return buildAuthUserProfile(created);
  }

  async checkUsernameAvailable(
    username: string,
  ): Promise<{ available: boolean }> {
    const normalized = username.trim().toLowerCase();
    if (!normalized || normalized.length < 3) {
      return { available: false };
    }
    const exists = await this.userModel.exists({
      usernameNormalized: normalized,
    });
    return { available: !exists };
  }

  async checkEmailAvailable(email: string): Promise<{ available: boolean }> {
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      return { available: false };
    }
    const blindIndex = this.dataSegregation.computeEmailBlindIndex(normalized);
    const exists = await this.userModel.exists({
      $or: [{ emailBlindIndex: blindIndex }, { email: normalized }],
    });
    return { available: !exists };
  }

  async login(data: LoginDto, ip?: string | null): Promise<AuthTokensResponse> {
    const email = data.email.toLowerCase();

    if (await this.lockoutService.isLocked(email)) {
      const remainingMs =
        await this.lockoutService.getLockoutRemainingMs(email);
      const remainingMin = Math.ceil(remainingMs / 60_000);
      throw new UnauthorizedException(
        `Account locked due to too many failed attempts. Try again in ${remainingMin} minute${remainingMin > 1 ? 's' : ''}.`,
      );
    }

    const blindIndex = this.dataSegregation.computeEmailBlindIndex(email);
    const userDoc = await this.userModel.findOne({
      $or: [{ emailBlindIndex: blindIndex }, { email }],
    });
    if (!userDoc) {
      await this.lockoutService.recordFailure(email);
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!userDoc.emailBlindIndex || !userDoc.emailEncrypted) {
      const encrypted = this.dataSegregation.encryptEmail(email);
      userDoc.emailEncrypted = encrypted.emailEncrypted;
      userDoc.emailBlindIndex = encrypted.emailBlindIndex;
      await userDoc.save();
      await this.dataSegregation.provisionSegregatedUserData({
        userId: String(userDoc.id),
        email,
        passwordHash: userDoc.passwordHash,
        username: userDoc.username,
        displayName: userDoc.displayName,
        role: userDoc.role,
        countryCode: userDoc.countryCode,
      });
    }

    const user = await ensureUserUsername(userDoc, this.userModel);

    if (user.deletedAt) {
      throw new UnauthorizedException('Account has been removed');
    }

    const passwordOk = await bcrypt.compare(data.password, user.passwordHash);
    if (!passwordOk) {
      await this.lockoutService.recordFailure(email);
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.lockoutService.recordSuccess(email);

    // Only after the password is proven: banned people get an appeal-only
    // session instead of a refusal they cannot contest.
    if (user.isBlocked) {
      return issueRestrictedSession(this.jwt, this.refreshTokenService, user);
    }

    // Existing accounts predate country capture — backfill on login.
    if (!user.countryCode) {
      void this.attachCountryFromIp(String(user.id), ip);
    }

    const payload: { sub: string; email: string; username: string } = {
      sub: String(user.id),
      email: user.email,
      username: user.username,
    };
    const accessToken = await this.jwt.signAsync(payload);
    const accessTokenExpiresAt =
      this.refreshTokenService.deriveAccessTokenExpiration(accessToken);
    const refresh = await this.refreshTokenService.issueRefreshToken(
      String(user.id),
      null,
      data.rememberMe,
    );
    return {
      accessToken,
      accessTokenExpiresAt,
      refreshToken: refresh.token,
      refreshTokenExpiresAt: refresh.expiresAt,
      user: buildAuthUserProfile(user),
    };
  }

  async loginWithOAuth(
    data: OAuthLoginDto,
    ip?: string | null,
  ): Promise<AuthTokensResponse> {
    // Delegate to the OAuth handler which manages all providers
    const oauthHandler = new AuthOAuthHandler(
      this.userModel,
      this.jwt,
      this.googleOAuth,
      this.appleOAuth,
      this.discordOAuth,
      this.refreshTokenService,
      this.lockoutService,
      this.geoLookup,
    );
    return oauthHandler.loginWithOAuth(data, ip);
  }

  async refreshToken(rawToken: string): Promise<AuthTokensResponse> {
    return this.refreshTokenService.refreshToken(
      rawToken,
      (user) => buildAuthUserProfile(user),
      (user) => ensureUserUsername(user, this.userModel),
    );
  }

  /** Revokes the presented refresh token; never throws. */
  async logout(rawToken: string): Promise<void> {
    await this.refreshTokenService.revokeByRawToken(rawToken);
  }

  searchUsers(params: UserSearchParams): Promise<UserSearchResult[]> {
    return searchUsers(this.userModel, this.agePolicy, params);
  }

  async getUserProfileById(userId: string): Promise<AuthUserProfile> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new UnauthorizedException('User not found');
    }
    const doc = await this.userModel.findById(userId);
    if (!doc) {
      throw new UnauthorizedException('User not found');
    }
    const ensured = await ensureUserUsername(doc, this.userModel);
    return buildAuthUserProfile(ensured);
  }

  async getPublicProfile(userId: string): Promise<PublicProfile> {
    const profile = await loadPublicProfile(this.userModel, userId);
    const visible = await this.agePolicy.can(userId, 'public_profile');
    return visible ? profile : toPrivateProfile(profile);
  }

  async blockUser(userId: string, blockedUserId: string): Promise<void> {
    await this.userModel.updateOne(
      { _id: userId },
      { $addToSet: { blockedUsers: blockedUserId } },
    );
  }

  async unblockUser(userId: string, blockedUserId: string): Promise<void> {
    await this.userModel.updateOne(
      { _id: userId },
      { $pull: { blockedUsers: blockedUserId } },
    );
  }

  async isUserBlocked(
    userId: string,
    potentiallyBlockedUserId: string,
  ): Promise<boolean> {
    if (!Types.ObjectId.isValid(userId)) return false;
    const user = await this.userModel
      .findById(userId)
      .select('blockedUsers')
      .lean();
    return user
      ? (user.blockedUsers || []).includes(potentiallyBlockedUserId)
      : false;
  }

  async getBlockedUsers(userId: string): Promise<string[]> {
    if (!Types.ObjectId.isValid(userId)) return [];
    const user = await this.userModel
      .findById(userId)
      .select('blockedUsers')
      .lean();
    return user?.blockedUsers || [];
  }

  async getBlockedUsersWithDetails(
    userId: string,
  ): Promise<Array<{ id: string; displayName: string; username: string }>> {
    if (!Types.ObjectId.isValid(userId)) return [];
    const user = await this.userModel
      .findById(userId)
      .select('blockedUsers')
      .lean();
    if (!user?.blockedUsers?.length) return [];
    const blocked = await this.userModel
      .find({ _id: { $in: user.blockedUsers } })
      .select('displayName username email')
      .lean();
    return blocked.map((u) => ({
      id: u._id.toString(),
      displayName: u.displayName || u.username || u.email || 'Unknown',
      username: u.username || '',
    }));
  }

  async getUserProfile(userId: string) {
    return this.dataSegregation.findProfileByUserId(userId);
  }

  async getUserWallet(userId: string) {
    return this.dataSegregation.findWalletByUserId(userId);
  }

  async getUserAuth(userId: string) {
    return this.dataSegregation.findAuthByUserId(userId);
  }
}
