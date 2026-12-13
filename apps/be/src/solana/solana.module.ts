import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { SolanaService } from './solana.service';
import { SolanaController } from './solana.controller';
import { SolanaPayController } from './solana-pay.controller';
import { SolanaPayService } from './lib/solana-pay.service';
import { ArcPaymentService } from './lib/arc-payment.service';
import { ArcHealthService } from './lib/arc-health.service';
import { ArcSignatureRegistry } from './lib/arc-signature-registry.service';
import {
  ArcRedeemedSignature,
  ArcRedeemedSignatureSchema,
} from './schemas/arc-redeemed-signature.schema';
import { WalletModule } from '../wallet/wallet.module';
import { EconomyModule } from '../economy/economy.module';
import { GeoBlockModule } from '../common/geo/geo-block.module';
import { ReceiptsModule } from '../payments/receipts';
import { AdminGeoBlockController } from '../common/admin-geo-block.controller';
import { RolesGuard } from '../auth/guards/roles.guard';
import { User, UserSchema } from '../auth/schemas/user.schema';

@Module({
  imports: [
    ConfigModule,
    WalletModule,
    EconomyModule,
    GeoBlockModule,
    ReceiptsModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      {
        name: ArcRedeemedSignature.name,
        schema: ArcRedeemedSignatureSchema,
      },
    ]),
  ],
  controllers: [SolanaController, SolanaPayController, AdminGeoBlockController],
  providers: [
    SolanaService,
    SolanaPayService,
    ArcHealthService,
    ArcSignatureRegistry,
    ArcPaymentService,
    RolesGuard,
  ],
  exports: [
    SolanaService,
    SolanaPayService,
    ArcSignatureRegistry,
    ArcPaymentService,
    GeoBlockModule,
  ],
})
export class SolanaModule {}
