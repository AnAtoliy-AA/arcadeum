import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { MailerModule } from '../../support/mailer.module';
import { User, UserSchema } from '../../auth/schemas/user.schema';
import {
  PurchaseReceipt,
  PurchaseReceiptSchema,
} from './schemas/purchase-receipt.schema';
import { ReceiptsService } from './receipts.service';
import { ReceiptsController } from './receipts.controller';
import { ReceiptsRetentionCron } from './receipts.cron';

/**
 * Purchase receipts with legal retention. Deliberately free of AuthModule /
 * PaymentsModule imports so purchase modules (gems, shop, solana) and the
 * account-deletion flow can import it without dependency cycles.
 */
@Module({
  imports: [
    ConfigModule,
    MailerModule,
    MongooseModule.forFeature([
      { name: PurchaseReceipt.name, schema: PurchaseReceiptSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [ReceiptsController],
  providers: [ReceiptsService, ReceiptsRetentionCron],
  exports: [ReceiptsService],
})
export class ReceiptsModule {}
