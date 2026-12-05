import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { MailerModule } from '../../support/mailer.module';
import { LegalModule } from '../../legal/legal.module';
import { User, UserSchema } from '../../auth/schemas/user.schema';
import {
  PurchaseReceipt,
  PurchaseReceiptSchema,
} from './schemas/purchase-receipt.schema';
import { ReceiptsService } from './receipts.service';
import { ReceiptsController } from './receipts.controller';
import { ReceiptsRetentionCron } from './receipts.cron';
import {
  CheckoutConsent,
  CheckoutConsentSchema,
} from './schemas/checkout-consent.schema';
import {
  ArcRiskAcknowledgement,
  ArcRiskAcknowledgementSchema,
} from './schemas/arc-risk-acknowledgement.schema';
import { CheckoutConsentService } from './consent/checkout-consent.service';
import { ArcRiskAckController } from './consent/arc-risk-ack.controller';

/**
 * Purchase receipts with legal retention. Deliberately free of AuthModule /
 * PaymentsModule imports so purchase modules (gems, shop, solana) and the
 * account-deletion flow can import it without dependency cycles.
 */
@Module({
  imports: [
    ConfigModule,
    MailerModule,
    LegalModule,
    MongooseModule.forFeature([
      { name: PurchaseReceipt.name, schema: PurchaseReceiptSchema },
      { name: User.name, schema: UserSchema },
      { name: CheckoutConsent.name, schema: CheckoutConsentSchema },
      {
        name: ArcRiskAcknowledgement.name,
        schema: ArcRiskAcknowledgementSchema,
      },
    ]),
  ],
  controllers: [ReceiptsController, ArcRiskAckController],
  providers: [ReceiptsService, CheckoutConsentService, ReceiptsRetentionCron],
  exports: [ReceiptsService, CheckoutConsentService],
})
export class ReceiptsModule {}
