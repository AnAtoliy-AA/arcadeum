import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../auth/schemas/user.schema';
import {
  UserAgeDeclaration,
  UserAgeDeclarationSchema,
} from './schemas/user-age-declaration.schema';
import {
  GuestAgeConfirmation,
  GuestAgeConfirmationSchema,
} from './schemas/guest-age-confirmation.schema';
import { AgePolicyService } from './age-policy.service';
import { GuestAgeService } from './guest-age.service';
import { AgeCapabilityGuard } from './age-capability.guard';
import { AgePolicyController } from './age-policy.controller';
import { AdminAgePolicyController } from './admin-age-policy.controller';

/**
 * Global so any module can inject AgePolicyService / use
 * `@RequireAgeCapability()` without importing this module.
 */
@Global()
@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserAgeDeclaration.name, schema: UserAgeDeclarationSchema },
      { name: GuestAgeConfirmation.name, schema: GuestAgeConfirmationSchema },
    ]),
  ],
  controllers: [AgePolicyController, AdminAgePolicyController],
  providers: [AgePolicyService, GuestAgeService, AgeCapabilityGuard],
  exports: [AgePolicyService, GuestAgeService, AgeCapabilityGuard],
})
export class AgePolicyModule {}
