import {
  ForbiddenException,
  GoneException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { randomBytes } from 'crypto';
import { Model, Types } from 'mongoose';
import { OCI_CONNECTION } from '../common/providers/mongo-connections.provider';
import { GameRoom } from '../games/schemas/game-room.schema';
import { User } from '../auth/schemas/user.schema';
import { WalletService } from '../wallet/wallet.service';
import { EconomySettingsService } from '../economy/economy-settings.service';
import { isBotId } from '../xp/lib/session-backfill';
import { Challenge, type ChallengeSource } from './schemas/challenge.schema';
import type {
  ChallengeAcceptView,
  ChallengeCreatedView,
  ChallengePublicView,
  ChallengeStatsView,
  ChallengeStatus,
} from './dto/challenge-views';

/** Link lifetime. Short enough to limit abuse, long enough for a chat reply. */
export const CHALLENGE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
/** New links one inviter may mint per rolling 24h (abuse limit). */
export const CHALLENGE_DAILY_CREATE_LIMIT = 20;

export interface ChallengeInviter {
  userId: string;
  anonymous: boolean;
}

@Injectable()
export class ChallengesService {
  private readonly logger = new Logger(ChallengesService.name);

  constructor(
    @InjectModel(Challenge.name)
    private readonly challengeModel: Model<Challenge>,
    @InjectModel(GameRoom.name, OCI_CONNECTION)
    private readonly roomModel: Model<GameRoom>,
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
    private readonly wallet: WalletService,
    private readonly economy: EconomySettingsService,
  ) {}

  /** Creates (or reuses) the challenge link for a room the caller sits in. */
  async create(
    inviter: ChallengeInviter,
    roomId: string,
    source: ChallengeSource = 'share',
  ): Promise<ChallengeCreatedView> {
    const room = await this.roomModel
      .findById(new Types.ObjectId(roomId))
      .select('gameId inviteCode status participants hostId')
      .lean()
      .exec();
    if (!room) throw new NotFoundException('Room not found');
    if (room.status === 'completed' && !room.participants?.length) {
      throw new GoneException('Room is no longer available');
    }
    const isMember =
      room.hostId === inviter.userId ||
      (room.participants ?? []).some((p) => p.userId === inviter.userId);
    if (!isMember) {
      throw new ForbiddenException('Join the room before inviting a friend');
    }

    const now = new Date();
    const existing = await this.challengeModel
      .findOne({
        // $eq keeps request values from being read as query operators.
        roomId: { $eq: roomId },
        inviterId: { $eq: inviter.userId },
        expiresAt: { $gt: now },
      })
      .lean()
      .exec();
    if (existing) return this.toCreated(existing);

    const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const recent = await this.challengeModel.countDocuments({
      inviterId: { $eq: inviter.userId },
      createdAt: { $gte: since },
    });
    if (recent >= CHALLENGE_DAILY_CREATE_LIMIT) {
      throw new HttpException(
        'Challenge limit reached for today',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const created = await this.challengeModel.create({
      token: randomBytes(9).toString('base64url'),
      roomId,
      gameId: room.gameId,
      inviteCode: room.inviteCode,
      inviterId: inviter.userId,
      inviterIsGuest: inviter.anonymous,
      source,
      expiresAt: new Date(now.getTime() + CHALLENGE_TTL_MS),
    });
    return this.toCreated(created.toObject());
  }

  async getPublic(token: string): Promise<ChallengePublicView> {
    const challenge = await this.findByToken(token);
    const status = await this.statusOf(challenge);
    return {
      gameId: challenge.gameId,
      status,
      inviterName: await this.inviterName(challenge),
      expiresAt: challenge.expiresAt.toISOString(),
    };
  }

  /** Counts the visit and hands back the room to join (guests allowed). */
  async accept(
    token: string,
    visitorId: string | null,
  ): Promise<ChallengeAcceptView> {
    const challenge = await this.findByToken(token);
    const status = await this.statusOf(challenge);
    if (status !== 'open') throw new GoneException(`Challenge ${status}`);
    if (visitorId !== challenge.inviterId) {
      await this.challengeModel.updateOne(
        { _id: challenge._id },
        { $inc: { acceptCount: 1 } },
      );
    }
    return {
      roomId: challenge.roomId,
      gameId: challenge.gameId,
      inviteCode: challenge.inviteCode ?? null,
    };
  }

  /**
   * Post-match hook: when a friend (any human other than the inviter)
   * finishes a game in a challenged room, mark the challenge completed and
   * pay the inviter once, within the configured daily cap.
   */
  async onRoomGameCompleted(
    roomId: string,
    playerIds: string[],
  ): Promise<void> {
    const humans = playerIds.filter((id) => !isBotId(id));
    const open = await this.challengeModel
      .find({ roomId: { $eq: roomId }, completedAt: null })
      .lean()
      .exec();
    for (const challenge of open) {
      const friend = humans.some((id) => id !== challenge.inviterId);
      if (!friend || !humans.includes(challenge.inviterId)) continue;
      const claimed = await this.challengeModel.findOneAndUpdate(
        { _id: challenge._id, completedAt: null },
        { $set: { completedAt: new Date() } },
      );
      if (!claimed) continue;
      try {
        await this.rewardInviter(challenge);
      } catch (err) {
        this.logger.warn(
          `Challenge reward failed for ${String(challenge._id)}: ${(err as Error).message}`,
        );
      }
    }
  }

  async stats(windowDays = 30): Promise<ChallengeStatsView> {
    const since = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000);
    const [row] = await this.challengeModel.aggregate<{
      created: number;
      accepted: number;
      completed: number;
      rewarded: number;
      payout: number;
    }>([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: null,
          created: { $sum: 1 },
          accepted: { $sum: { $cond: [{ $gt: ['$acceptCount', 0] }, 1, 0] } },
          completed: {
            $sum: { $cond: [{ $ne: ['$completedAt', null] }, 1, 0] },
          },
          rewarded: { $sum: { $cond: [{ $ne: ['$rewardedAt', null] }, 1, 0] } },
          payout: { $sum: '$rewardCoins' },
        },
      },
    ]);
    return {
      windowDays,
      created: row?.created ?? 0,
      accepted: row?.accepted ?? 0,
      completed: row?.completed ?? 0,
      rewarded: row?.rewarded ?? 0,
      payout: row?.payout ?? 0,
    };
  }

  private async rewardInviter(
    challenge: Pick<
      Challenge,
      '_id' | 'inviterId' | 'inviterIsGuest' | 'gameId'
    >,
  ): Promise<void> {
    if (challenge.inviterIsGuest) return;
    const [amount, cap] = await Promise.all([
      this.economy.getNumber('challenge_inviter_reward_coins'),
      this.economy.getNumber('challenge_inviter_daily_cap_coins'),
    ]);
    if (amount <= 0 || cap <= 0) return;

    const dayStart = new Date();
    dayStart.setUTCHours(0, 0, 0, 0);
    const [today] = await this.challengeModel.aggregate<{ total: number }>([
      {
        $match: {
          inviterId: challenge.inviterId,
          rewardedAt: { $gte: dayStart },
        },
      },
      { $group: { _id: null, total: { $sum: '$rewardCoins' } } },
    ]);
    if ((today?.total ?? 0) + amount > cap) return;

    await this.wallet.credit(
      challenge.inviterId,
      'coins',
      amount,
      'challenge_reward',
      `challenge-${String(challenge._id)}-reward`,
      { challengeId: String(challenge._id), gameId: challenge.gameId },
    );
    await this.challengeModel.updateOne(
      { _id: challenge._id },
      { $set: { rewardedAt: new Date(), rewardCoins: amount } },
    );
  }

  private async findByToken(token: string): Promise<Challenge> {
    if (!/^[A-Za-z0-9_-]{8,32}$/.test(token)) {
      throw new NotFoundException('Challenge not found');
    }
    const challenge = await this.challengeModel
      .findOne({ token: { $eq: token } })
      .lean()
      .exec();
    if (!challenge) throw new NotFoundException('Challenge not found');
    // Lean documents carry the same fields; only Document methods are absent.
    return challenge as unknown as Challenge;
  }

  private async statusOf(challenge: Challenge): Promise<ChallengeStatus> {
    if (challenge.expiresAt.getTime() <= Date.now()) return 'expired';
    const room = await this.roomModel
      .findById(new Types.ObjectId(challenge.roomId))
      .select('status')
      .lean()
      .exec();
    return !room || room.status === 'completed' ? 'ended' : 'open';
  }

  private async inviterName(challenge: Challenge): Promise<string | null> {
    if (
      challenge.inviterIsGuest ||
      !Types.ObjectId.isValid(challenge.inviterId)
    ) {
      return null;
    }
    const user = await this.userModel
      .findById(challenge.inviterId)
      .select('username displayName')
      .lean()
      .exec();
    return user?.displayName || user?.username || null;
  }

  private toCreated(c: Pick<Challenge, 'token' | 'gameId' | 'expiresAt'>) {
    return {
      token: c.token,
      gameId: c.gameId,
      expiresAt: c.expiresAt.toISOString(),
    };
  }
}
