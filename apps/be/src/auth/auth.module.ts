import { Module, forwardRef } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { UserAuth, UserAuthSchema } from './schemas/user-auth.schema';
import { UserProfile, UserProfileSchema } from './schemas/user-profile.schema';
import { UserWallet, UserWalletSchema } from './schemas/user-wallet.schema';
import { ReferralModule } from '../referrals/referral.module';
import {
  RefreshToken,
  RefreshTokenSchema,
} from './schemas/refresh-token.schema';
import {
  PasswordResetToken,
  PasswordResetTokenSchema,
} from './schemas/password-reset-token.schema';
import {
  Friendship,
  FriendshipSchema,
} from '../friends/schemas/friendship.schema';
import { MagicLink, MagicLinkSchema } from './schemas/magic-link.schema';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { JwtStrategy } from './jwt/jwt.strategy';
import {
  OAuthClientService,
  RefreshTokenService,
  GoogleOAuthService,
  AppleOAuthService,
  DiscordOAuthService,
  PasswordResetService,
  SignupRewardService,
  LoginLockoutService,
  MagicLinkService,
  UserDataSegregationService,
} from './services';
import { UserRoleResolver } from './lib/user-role-resolver.service';
import { AuthThrottlerGuard } from './lib/auth-throttler.guard';
import { resolveJwtSecret } from '../common/utils/jwt-secret.util';
import { MailerModule } from '../support/mailer.module';
import { RateStateModule } from '../common/rate-state';
import { GeoModule } from '../common/geo/geo.module';
import { AgePolicyModule } from '../age-policy/age-policy.module';
import { SessionsModule } from './sessions/sessions.module';
import { GuestSessionController } from './guest/guest-session.controller';
import { GuestSessionService } from './guest/guest-session.service';
import {
  GuestIdClaim,
  GuestIdClaimSchema,
} from './guest/schemas/guest-id-claim.schema';

@Module({
  imports: [
    // PasswordResetService ends a user's sessions after a reset.
    SessionsModule,
    forwardRef(() => ReferralModule),
    ConfigModule,
    MailerModule,
    RateStateModule,
    GeoModule,
    AgePolicyModule,
    // Self-register ThrottlerModule so AuthThrottlerGuard's deps resolve
    // even when AuthModule is loaded outside the full app.module graph
    // (e.g. integration tests that wire AuthModule directly into a
    // Test.createTestingModule). The per-route @Throttle() decorators
    // override the limit/ttl on a per-endpoint basis.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserAuth.name, schema: UserAuthSchema },
      { name: UserProfile.name, schema: UserProfileSchema },
      { name: UserWallet.name, schema: UserWalletSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
      { name: PasswordResetToken.name, schema: PasswordResetTokenSchema },
      { name: Friendship.name, schema: FriendshipSchema },
      { name: MagicLink.name, schema: MagicLinkSchema },
      { name: GuestIdClaim.name, schema: GuestIdClaimSchema },
    ]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        global: true,
        secret: resolveJwtSecret(config),
        signOptions: { expiresIn: '15m' },
      }),
    }),
  ],
  controllers: [AuthController, GuestSessionController],
  providers: [
    AuthService,
    GuestSessionService,
    JwtStrategy,
    OAuthClientService,
    RefreshTokenService,
    GoogleOAuthService,
    AppleOAuthService,
    DiscordOAuthService,
    PasswordResetService,
    SignupRewardService,
    LoginLockoutService,
    MagicLinkService,
    UserDataSegregationService,
    UserRoleResolver,
    AuthThrottlerGuard,
  ],
  exports: [AuthService, UserRoleResolver, UserDataSegregationService],
})
export class AuthModule {}
