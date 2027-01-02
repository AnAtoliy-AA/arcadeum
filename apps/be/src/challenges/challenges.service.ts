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
import { ChallengeRewardDay } from './schemas/challenge-reward-day.schema';
import {
  MAX_REWARDS_PER_FRIEND_DAY,
  MAX_REWARDS_PER_IP_DAY,
  MAX_VISITORS,
  PAIR_REPEAT_WINDOW_MS,
  SUSPICIOUS_REASONS,
  evaluateFriend,
  isRegisteredId,
  utcDayKey,
  type ChallengeBlockReason,
} from './challenge-reward-rules';
import type {
  ChallengeAcceptView,
  ChallengeCreatedView,
  ChallengeFlaggedView,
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
    @InjectModel(ChallengeRewardDay.name)
    private readonly rewardDayModel: Model<ChallengeRewardDay>,
  ) {}

  /** Creates (or reuses) the challenge link for a room the caller sits in. */
  async create(
    inviter: ChallengeInviter,
    roomId: string,
    source: ChallengeSource = 'share',
    inviterIpHash: string | null = null,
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
      inviterIpHash,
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
    ipHash: string | null = null,
  ): Promise<ChallengeAcceptView> {
    const challenge = await this.findByToken(token);
    const status = await this.statusOf(challenge);
    if (status !== 'open') throw new GoneException(`Challenge ${status}`);
    if (visitorId !== challenge.inviterId) {
      await this.challengeModel.updateOne(
        { _id: challenge._id },
        {
          $inc: { acceptCount: 1 },
          ...(ipHash
            ? {
                $push: {
                  visitors: {
                    $each: [{ userId: visitorId, ipHash }],
                    $slice: -MAX_VISITORS,
                  },
                },
              }
            : {}),
        },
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
    durationMs?: number,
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
        await this.rewardInviter(
          challenge,
          humans.filter((id) => id !== challenge.inviterId),
          durationMs,
        );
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
      | '_id'
      | 'inviterId'
      | 'inviterIsGuest'
      | 'gameId'
      | 'inviterIpHash'
      | 'visitors'
    >,
    friendIds: string[],
    durationMs?: number,
  ): Promise<void> {
    if (challenge.inviterIsGuest) return;
    const [amount, cap] = await Promise.all([
      this.economy.getNumber('challenge_inviter_reward_coins'),
      this.economy.getNumber('challenge_inviter_daily_cap_coins'),
    ]);
    if (amount <= 0 || cap <= 0) return;

    const verdict = evaluateFriend({
      friendIds,
      visitors: challenge.visitors ?? [],
      inviterIpHash: challenge.inviterIpHash,
      durationMs,
    });
    const friendId = friendIds.find(isRegisteredId) ?? null;
    const friendIpHash = verdict.visitor?.ipHash ?? null;
    if (verdict.reason) return this.block(challenge, verdict.reason, friendId);

    const now = new Date();
    const dayStart = new Date(now);
    dayStart.setUTCHours(0, 0, 0, 0);
    const [ipToday, friendToday, pair] = await Promise.all([
      friendIpHash
        ? this.challengeModel.countDocuments({
            friendIpHash: { $eq: friendIpHash },
            rewardedAt: { $gte: dayStart },
          })
        : 0,
      this.challengeModel.countDocuments({
        friendId: { $eq: friendId },
        rewardedAt: { $gte: dayStart },
      }),
      this.challengeModel.countDocuments({
        inviterId: { $eq: challenge.inviterId },
        friendId: { $eq: friendId },
        rewardedAt: { $gte: new Date(now.getTime() - PAIR_REPEAT_WINDOW_MS) },
      }),
    ]);
    if (ipToday >= MAX_REWARDS_PER_IP_DAY) {
      return this.block(challenge, 'ip_cap', friendId);
    }
    if (friendToday >= MAX_REWARDS_PER_FRIEND_DAY) {
      return this.block(challenge, 'friend_cap', friendId);
    }
    if (pair > 0) return this.block(challenge, 'pair_repeat', friendId);

    if (!(await this.reserveDailyBudget(challenge.inviterId, amount, cap))) {
      return this.block(challenge, 'daily_cap', friendId);
    }
    try {
      await this.wallet.credit(
        challenge.inviterId,
        'coins',
        amount,
        'challenge_reward',
        `challenge-${String(challenge._id)}-reward`,
        { challengeId: String(challenge._id), gameId: challenge.gameId },
      );
    } catch (err) {
      await this.releaseDailyBudget(challenge.inviterId, amount);
      throw err;
    }
    await this.challengeModel.updateOne(
      { _id: challenge._id },
      {
        $set: {
          rewardedAt: new Date(),
          rewardCoins: amount,
          friendId,
          friendIpHash,
        },
      },
    );
  }

  /**
   * Atomic per inviter and UTC day: the counter only grows while the new
   * total stays within the cap, so parallel payouts cannot overshoot.
   */
  private async reserveDailyBudget(
    inviterId: string,
    amount: number,
    cap: number,
  ): Promise<boolean> {
    if (amount > cap) return false;
    const now = new Date();
    try {
      const doc = await this.rewardDayModel.findOneAndUpdate(
        {
          inviterId: { $eq: inviterId },
          day: utcDayKey(now),
          total: { $lte: cap - amount },
        },
        {
          $inc: { total: amount },
          $setOnInsert: {
            expiresAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
          },
        },
        { upsert: true, new: true },
      );
      return Boolean(doc);
    } catch (err) {
      // Unique index hit: the day row exists but is over the cap.
      if ((err as { code?: number }).code === 11000) return false;
      throw err;
    }
  }

  private async releaseDailyBudget(
    inviterId: string,
    amount: number,
  ): Promise<void> {
    await this.rewardDayModel
      .updateOne(
        { inviterId: { $eq: inviterId }, day: utcDayKey(new Date()) },
        { $inc: { total: -amount } },
      )
      .catch(() => undefined);
  }

  /** Records why no reward was paid; suspicious patterns are flagged and logged. */
  private async block(
    challenge: Pick<Challenge, '_id' | 'inviterId'>,
    reason: ChallengeBlockReason,
    friendId: string | null,
  ): Promise<void> {
    const flagged = SUSPICIOUS_REASONS.has(reason);
    await this.challengeModel.updateOne(
      { _id: challenge._id },
      { $set: { blockedReason: reason, flagged, friendId } },
    );
    if (flagged) {
      this.logger.warn(
        `Challenge ${String(challenge._id)} reward blocked (${reason}) inviter=${challenge.inviterId} friend=${friendId ?? 'none'}`,
      );
    }
  }

  /** Recent flagged challenges for the admin review list. */
  async flagged(limit = 50): Promise<ChallengeFlaggedView[]> {
    const rows = await this.challengeModel
      .find({ flagged: true })
      .sort({ completedAt: -1 })
      .limit(Math.min(Math.max(limit, 1), 200))
      .select('inviterId friendId blockedReason gameId completedAt')
      .lean()
      .exec();
    return rows.map((r) => ({
      id: String(r._id),
      inviterId: r.inviterId,
      friendId: r.friendId ?? null,
      reason: r.blockedReason ?? 'unknown',
      gameId: r.gameId,
      completedAt: r.completedAt ? r.completedAt.toISOString() : null,
    }));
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
    return challenge;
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
