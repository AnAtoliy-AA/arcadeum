import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { EconomyModule } from '../../economy/economy.module';
import {
  GeoBlockedCountry,
  GeoBlockedCountrySchema,
} from '../schemas/geo-blocked-country.schema';
import {
  GeoBlockGuard,
  GeoBlockService,
  PaymentsGeoGuard,
} from '../guards/geo-block.guard';
import { GeoBlockBootstrap } from '../lib/geo-block-bootstrap';
import { GeoLocationService } from './geo-location.service';

/**
 * Compliance geo-blocking shared by every module that takes payments or
 * exposes token features: `PaymentsGeoGuard` (sanctions baseline) and
 * `GeoBlockGuard` (crypto scope).
 */
@Module({
  imports: [
    ConfigModule,
    EconomyModule,
    MongooseModule.forFeature([
      { name: GeoBlockedCountry.name, schema: GeoBlockedCountrySchema },
    ]),
  ],
  providers: [
    GeoLocationService,
    GeoBlockService,
    GeoBlockGuard,
    PaymentsGeoGuard,
    GeoBlockBootstrap,
  ],
  exports: [GeoBlockService, GeoBlockGuard, PaymentsGeoGuard],
})
export class GeoBlockModule {}
