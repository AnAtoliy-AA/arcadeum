import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../auth/schemas/user.schema';
import {
  RefreshToken,
  RefreshTokenSchema,
} from '../auth/schemas/refresh-token.schema';
import { EconomyModule } from '../economy/economy.module';
import { MailerModule } from '../support/mailer.module';
import { ReceiptsModule } from '../payments/receipts';
import { LegalModule } from '../legal/legal.module';
import {
  AccountDeletionRequest,
  AccountDeletionRequestSchema,
} from './schemas/account-deletion-request.schema';
import { AccountErasureService } from './erasure/account-erasure.service';
import {
  ERASURE_REDIS,
  RedisErasureService,
} from './erasure/redis-erasure.service';
import { AccountDeletionService } from './account-deletion.service';
import { AccountDeletionController } from './account-deletion.controller';
import { AdminAccountDeletionController } from './admin-account-deletion.controller';
import { AccountDeletionCron } from './account-deletion.cron';
import { RolesGuard } from '../auth/guards/roles.guard';
import {
  DataExportRequest,
  DataExportRequestSchema,
} from './schemas/data-export-request.schema';
import { UserDataCollectorService } from './export/user-data-collector.service';
import { DataExportService } from './data-export.service';
import { DataExportController } from './data-export.controller';
import { DataExportCron } from './data-export.cron';
import { RetentionService } from './retention/retention.service';
import { RetentionCron } from './retention/retention.cron';
import {
  MarketingPreference,
  MarketingPreferenceSchema,
} from './marketing/marketing-preference.schema';
import { MarketingConsentService } from './marketing/marketing-consent.service';
import { MarketingController } from './marketing/marketing.controller';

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
      { name: DataExportRequest.name, schema: DataExportRequestSchema },
      { name: MarketingPreference.name, schema: MarketingPreferenceSchema },
    ]),
    EconomyModule,
    MailerModule,
    ReceiptsModule,
    LegalModule,
  ],
  controllers: [
    AccountDeletionController,
    AdminAccountDeletionController,
    DataExportController,
    MarketingController,
  ],
  providers: [
    {
      // Dedicated client: the sweep must not share state with game services.
      provide: ERASURE_REDIS,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Redis | null => {
        const redisUrl = config.get<string>('REDIS_URL');
        if (!redisUrl) return null;
        const client = new Redis(redisUrl, {
          maxRetriesPerRequest: 3,
          lazyConnect: true,
        });
        client.on('error', (err: Error) => {
          new Logger('PrivacyModule').warn(`Erasure Redis: ${err.message}`);
        });
        return client;
      },
    },
    RedisErasureService,
    AccountErasureService,
    AccountDeletionService,
    AccountDeletionCron,
    RolesGuard,
    UserDataCollectorService,
    DataExportService,
    DataExportCron,
    RetentionService,
    RetentionCron,
    MarketingConsentService,
  ],
  exports: [
    AccountDeletionService,
    AccountErasureService,
    MarketingConsentService,
  ],
})
export class PrivacyModule {}
