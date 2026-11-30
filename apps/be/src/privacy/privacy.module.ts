import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../auth/schemas/user.schema';
import {
  RefreshToken,
  RefreshTokenSchema,
} from '../auth/schemas/refresh-token.schema';
import { EconomyModule } from '../economy/economy.module';
import { MailerModule } from '../support/mailer.module';
import {
  AccountDeletionRequest,
  AccountDeletionRequestSchema,
} from './schemas/account-deletion-request.schema';
import { AccountErasureService } from './erasure/account-erasure.service';
import { AccountDeletionService } from './account-deletion.service';
import { AccountDeletionController } from './account-deletion.controller';
import { AdminAccountDeletionController } from './admin-account-deletion.controller';
import { AccountDeletionCron } from './account-deletion.cron';
import { RolesGuard } from '../auth/guards/roles.guard';

/** Data subject rights: account deletion (and later export / retention). */
@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: AccountDeletionRequest.name,
        schema: AccountDeletionRequestSchema,
      },
      { name: User.name, schema: UserSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
    ]),
    EconomyModule,
    MailerModule,
  ],
  controllers: [AccountDeletionController, AdminAccountDeletionController],
  providers: [
    AccountErasureService,
    AccountDeletionService,
    AccountDeletionCron,
    RolesGuard,
  ],
  exports: [AccountDeletionService, AccountErasureService],
})
export class PrivacyModule {}
