import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { XpSettings, XpSettingsSchema } from './schemas/xp-settings.schema';
import { XpSettingsService } from './xp-settings.service';
import { AdminXpSettingsController } from './admin-xp-settings.controller';
import { PrestigeService } from './prestige.service';
import { PrestigeController } from './prestige.controller';
import { RolesGuard } from '../auth/guards/roles.guard';
import { User, UserSchema } from '../auth/schemas/user.schema';

/**
 * XpModule does NOT import AuthModule to avoid circular dependencies.
 * RolesGuard is provided locally (same pattern as EconomyModule).
 * User model and XpSettings are both on the default connection.
 */
import {
  UserInventoryItem,
  UserInventoryItemSchema,
} from '../shop/schemas/user-inventory-item.schema';
import { WalletModule } from '../wallet/wallet.module';
import { LevelRewardsService } from './level-rewards.service';
import { LevelRewardsController } from './level-rewards.controller';
import { BackfillXpService } from './backfill-xp.service';
import { AdminXpBackfillController } from './admin-xp-backfill.controller';
import {
  PlayerStats,
  PlayerStatsSchema,
} from '../games/schemas/player-stats.schema';
import {
  PlayerStatRecord,
  PlayerStatRecordSchema,
} from '../games/schemas/player-stat-record.schema';
import {
  GameSession,
  GameSessionSchema,
} from '../games/schemas/game-session.schema';
import { GameRoom, GameRoomSchema } from '../games/schemas/game-room.schema';
import { OCI_CONNECTION } from '../common/providers/mongo-connections.provider';
import { GameEnginesModule } from '../games/engines/engines.module';
import { SessionXpBackfillService } from './session-xp-backfill.service';

@Module({
  imports: [
    ConfigModule,
    WalletModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: XpSettings.name, schema: XpSettingsSchema },
      { name: UserInventoryItem.name, schema: UserInventoryItemSchema },
      { name: PlayerStats.name, schema: PlayerStatsSchema },
      { name: PlayerStatRecord.name, schema: PlayerStatRecordSchema },
    ]),
    // Live game sessions/rooms (read + claim marker) for the session backfill.
    MongooseModule.forFeature(
      [
        { name: GameSession.name, schema: GameSessionSchema },
        { name: GameRoom.name, schema: GameRoomSchema },
      ],
      OCI_CONNECTION,
    ),
    GameEnginesModule,
  ],
  providers: [
    XpSettingsService,
    PrestigeService,
    LevelRewardsService,
    BackfillXpService,
    SessionXpBackfillService,
    RolesGuard,
  ],
  controllers: [
    AdminXpSettingsController,
    PrestigeController,
    LevelRewardsController,
    AdminXpBackfillController,
  ],
  exports: [XpSettingsService, PrestigeService, LevelRewardsService],
})
export class XpModule {}
