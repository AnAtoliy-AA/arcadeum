import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OCI_CONNECTION } from '../common/providers/mongo-connections.provider';
import { GameRoom, GameRoomSchema } from '../games/schemas/game-room.schema';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { WalletModule } from '../wallet/wallet.module';
import { EconomyModule } from '../economy/economy.module';
import { ChallengesController } from './challenges.controller';
import { ChallengesService } from './challenges.service';
import { Challenge, ChallengeSchema } from './schemas/challenge.schema';
import {
  ChallengeRewardDay,
  ChallengeRewardDaySchema,
} from './schemas/challenge-reward-day.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Challenge.name, schema: ChallengeSchema },
      { name: ChallengeRewardDay.name, schema: ChallengeRewardDaySchema },
      { name: User.name, schema: UserSchema },
    ]),
    MongooseModule.forFeature(
      [{ name: GameRoom.name, schema: GameRoomSchema }],
      OCI_CONNECTION,
    ),
    WalletModule,
    EconomyModule,
  ],
  controllers: [ChallengesController],
  providers: [ChallengesService],
  exports: [ChallengesService],
})
export class ChallengesModule {}
