import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  TermsAcceptance,
  TermsAcceptanceSchema,
} from './schemas/terms-acceptance.schema';
import { LegalController } from './legal.controller';
import { LegalService } from './legal.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TermsAcceptance.name, schema: TermsAcceptanceSchema },
    ]),
  ],
  controllers: [LegalController],
  providers: [LegalService],
  exports: [LegalService],
})
export class LegalModule {}
