import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../schemas/user.schema';
import {
  RefreshToken,
  RefreshTokenSchema,
} from '../schemas/refresh-token.schema';
import { AccountStatusService } from './account-status.service';
import { SessionRevocationService } from './session-revocation.service';

/** Global so guards and moderation code can use it without extra imports. */
@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
    ]),
  ],
  providers: [AccountStatusService, SessionRevocationService],
  exports: [AccountStatusService, SessionRevocationService],
})
export class SessionsModule {}
