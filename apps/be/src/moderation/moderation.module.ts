import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { RolesGuard } from '../auth/guards/roles.guard';
import { User, UserSchema } from '../auth/schemas/user.schema';
import {
  UserProfile,
  UserProfileSchema,
} from '../auth/schemas/user-profile.schema';
import { Message, MessageSchema } from '../chat/schemas/message.schema';
import { GameRoom, GameRoomSchema } from '../games/schemas/game-room.schema';
import {
  GameSession,
  GameSessionSchema,
} from '../games/schemas/game-session.schema';
import { OCI_CONNECTION } from '../common/providers/mongo-connections.provider';
import { NotificationsModule } from '../notifications/notifications.module';
import { Report, ReportSchema } from './schemas/report.schema';
import { Sanction, SanctionSchema } from './schemas/sanction.schema';
import {
  ModerationAudit,
  ModerationAuditSchema,
} from './schemas/moderation-audit.schema';
import {
  ModerationSettings,
  ModerationSettingsSchema,
} from './schemas/moderation-settings.schema';
import { ModerationController } from './controllers/moderation.controller';
import { AdminModerationController } from './controllers/admin-moderation.controller';
import { ReportsService } from './services/reports.service';
import { SanctionsService } from './services/sanctions.service';
import { ModerationAdminService } from './services/moderation-admin.service';
import { ModerationAuditService } from './services/moderation-audit.service';
import { ModerationSettingsService } from './services/moderation-settings.service';
import { ModerationNotifier } from './services/moderation-notifier.service';
import { ChatPolicyService } from './services/chat-policy.service';

/**
 * Reports, blocks, chat filtering and the admin moderation queue (DSA notice
 * and action, statements of reasons, internal complaints). Other modules
 * import it for ChatPolicyService.
 */
@Module({
  imports: [
    AuthModule,
    NotificationsModule,
    MongooseModule.forFeature([
      { name: Report.name, schema: ReportSchema },
      { name: Sanction.name, schema: SanctionSchema },
      { name: ModerationAudit.name, schema: ModerationAuditSchema },
      { name: ModerationSettings.name, schema: ModerationSettingsSchema },
      { name: User.name, schema: UserSchema },
      { name: UserProfile.name, schema: UserProfileSchema },
      { name: Message.name, schema: MessageSchema },
    ]),
    MongooseModule.forFeature(
      [
        { name: GameRoom.name, schema: GameRoomSchema },
        { name: GameSession.name, schema: GameSessionSchema },
      ],
      OCI_CONNECTION,
    ),
  ],
  controllers: [ModerationController, AdminModerationController],
  providers: [
    RolesGuard,
    ReportsService,
    SanctionsService,
    ModerationAdminService,
    ModerationAuditService,
    ModerationSettingsService,
    ModerationNotifier,
    ChatPolicyService,
  ],
  exports: [ChatPolicyService, ModerationSettingsService],
})
export class ModerationModule {}
