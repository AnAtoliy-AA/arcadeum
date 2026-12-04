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
import { ChatAgePolicyService } from './chat-age-policy.service';
import {
  Friendship,
  FriendshipSchema,
} from '../friends/schemas/friendship.schema';
import { Chat, ChatSchema } from '../chat/schemas/chat.schema';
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
      { name: Friendship.name, schema: FriendshipSchema },
      { name: Chat.name, schema: ChatSchema },
    ]),
  ],
  controllers: [AgePolicyController, AdminAgePolicyController],
  providers: [
    AgePolicyService,
    GuestAgeService,
    AgeCapabilityGuard,
    ChatAgePolicyService,
  ],
  exports: [
    AgePolicyService,
    GuestAgeService,
    AgeCapabilityGuard,
    ChatAgePolicyService,
  ],
})
export class AgePolicyModule {}
