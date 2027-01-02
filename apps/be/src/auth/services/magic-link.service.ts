/**
 * Magic link authentication service.
 * Handles magic link token generation, validation, and consumption.
 */
import {
  forwardRef,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as crypto from 'crypto';
import { MagicLink, MagicLinkDocument } from '../schemas/magic-link.schema';
import { User, UserDocument } from '../schemas/user.schema';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenService } from './refresh-token.service';
import { buildAuthUserProfile } from '../auth-helpers';
import type { AuthTokensResponse } from '../lib/types';
import { issueRestrictedSession } from '../lib/restricted-session';
import { AgePolicyService } from '../../age-policy/age-policy.service';
import { AuthService } from '../auth.service';

const MAGIC_LINK_EXPIRY_MINUTES = 15;
const MAGIC_LINK_TOKEN_LENGTH = 32;
/** Unused links kept per email; older ones are dropped, never all of them. */
const MAX_LIVE_LINKS_PER_EMAIL = 5;

/**
 * Tokens are stored as SHA-256 hashes (in the existing `token` field, so the
 * unique index keeps working), like password reset tokens. A read-only DB leak
 * then does not hand out sign-in links. The token is 256 random bits, so an
 * unsalted fast hash is enough.
 */
export function hashMagicLinkToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class MagicLinkService {
  private readonly logger = new Logger(MagicLinkService.name);

  constructor(
    @InjectModel(MagicLink.name)
    private readonly magicLinkModel: Model<MagicLinkDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly jwt: JwtService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly agePolicy: AgePolicyService,
    @Inject(forwardRef(() => AuthService))
    private readonly authService: AuthService,
  ) {}

  /**
   * Generate a magic link token for the given email.
   * Returns 200 for both existing and unknown emails to prevent account enumeration.
   */
  async requestMagicLink(email: string): Promise<{ success: boolean }> {
    const normalizedEmail = email.toLowerCase().trim();

    const token = crypto
      .randomBytes(MAGIC_LINK_TOKEN_LENGTH)
      .toString('base64url');

    const expiresAt = new Date(
      Date.now() + MAGIC_LINK_EXPIRY_MINUTES * 60 * 1000,
    );

    // Find existing user if any
    const user = await this.userModel.findOne({ email: normalizedEmail });

    // Do not invalidate outstanding links here: anyone could otherwise
    // cancel a victim's pending link by requesting a new one for their
    // address. Keep only the newest few unused links instead.
    const stale = await this.magicLinkModel
      .find({ email: normalizedEmail, used: false })
      .sort({ createdAt: -1 })
      .skip(MAX_LIVE_LINKS_PER_EMAIL - 1)
      .select('_id')
      .lean();
    if (stale.length > 0) {
      await this.magicLinkModel.updateMany(
        { _id: { $in: stale.map((row) => row._id) } },
        { $set: { used: true } },
      );
    }

    await this.magicLinkModel.create({
      email: normalizedEmail,
      token: hashMagicLinkToken(token),
      expiresAt,
      userId: user?._id,
    });

    // TODO: Send magic link email via mailer
    // For now, log only the token prefix for debugging (never log full token in production)
    const tokenPrefix = token.substring(0, 8);
    this.logger.debug(
      `Magic link requested for ${normalizedEmail} (token: ${tokenPrefix}...)`,
    );

    return { success: true };
  }

  /**
   * Verify a magic link token and return auth tokens.
   *
   * A link for an unknown email creates an account, so it goes through the
   * same gates as registration: the age declaration is required and checked
   * BEFORE the link is consumed (a rejected or missing birth date leaves the
   * link usable), and the account is created by `AuthService.register`
   * (age record, data segregation, starter items, signup reward).
   */
  async verifyMagicLink(
    token: string,
    dob: { birthYear?: number; birthMonth?: number } = {},
    ip?: string | null,
  ): Promise<AuthTokensResponse> {
    if (typeof token !== 'string' || token.trim().length === 0) {
      throw new UnauthorizedException('Invalid or expired magic link');
    }
    const tokenHash = hashMagicLinkToken(token.trim());
    const live = await this.magicLinkModel.findOne({
      token: { $eq: tokenHash },
      used: false,
      expiresAt: { $gt: new Date() },
    });
    if (!live) {
      throw new UnauthorizedException('Invalid or expired magic link');
    }

    const existing = live.userId
      ? await this.userModel.findById(live.userId)
      : await this.userModel.findOne({ email: live.email });

    if (!existing) {
      // New account: the same age gate as password sign-up, before anything
      // is consumed or stored.
      this.agePolicy.assertRegistrationAllowed({
        birthYear: dob.birthYear,
        birthMonth: dob.birthMonth,
      });
    }

    // Atomic single use: two parallel verifies cannot both win.
    const claimed = await this.magicLinkModel.findOneAndUpdate(
      { _id: live._id, used: false, expiresAt: { $gt: new Date() } },
      { $set: { used: true } },
    );
    if (!claimed) {
      throw new UnauthorizedException('Invalid or expired magic link');
    }

    const user: UserDocument =
      existing ?? (await this.createUserFromMagicLink(live.email, dob, ip));

    if (user.deletedAt) {
      throw new UnauthorizedException('Account has been removed');
    }

    if (user.isBlocked) {
      return issueRestrictedSession(this.jwt, this.refreshTokenService, user);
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
    );

    return {
      accessToken,
      accessTokenExpiresAt,
      refreshToken: refresh.token,
      refreshTokenExpiresAt: refresh.expiresAt,
      user: buildAuthUserProfile(user),
    };
  }

  private async createUserFromMagicLink(
    email: string,
    dob: { birthYear?: number; birthMonth?: number },
    ip?: string | null,
  ): Promise<UserDocument> {
    const local = email.split('@')[0] ?? '';
    const base = local.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16);
    let candidate =
      base.length >= 3 ? base : `user${crypto.randomInt(1000, 10000)}`;
    let suffix = 1;
    while (
      await this.userModel.exists({
        usernameNormalized: candidate.toLowerCase(),
      })
    ) {
      candidate = `${base.length >= 3 ? base : 'user'}${suffix}`;
      suffix += 1;
    }
    // Nobody knows this password: the account is entered through links or a
    // later "forgot password" reset. It satisfies the register password rule.
    const password = `Aa1${crypto.randomBytes(24).toString('base64url')}`;
    await this.authService.register(
      {
        email,
        password,
        username: candidate,
        birthYear: dob.birthYear,
        birthMonth: dob.birthMonth,
      },
      ip,
    );
    const created = await this.userModel.findOne({ email });
    if (!created) {
      throw new UnauthorizedException('Invalid or expired magic link');
    }
    return created;
  }
}
