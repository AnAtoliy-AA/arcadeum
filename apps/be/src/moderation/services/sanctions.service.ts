import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { SessionRevocationService } from '../../auth/sessions/session-revocation.service';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { randomBytes } from 'crypto';
import { Model, Types } from 'mongoose';
import { User } from '../../auth/schemas/user.schema';
import { UserProfile } from '../../auth/schemas/user-profile.schema';
import { Message } from '../../chat/schemas/message.schema';
import { GameRoom } from '../../games/schemas/game-room.schema';
import { GameSession } from '../../games/schemas/game-session.schema';
import { OCI_CONNECTION } from '../../common/providers/mongo-connections.provider';
import { Sanction } from '../schemas/sanction.schema';
import type { Report } from '../schemas/report.schema';
import {
  MODERATION_DEFAULTS,
  type DecisionGround,
  type SanctionAction,
} from '../moderation.constants';
import type { DecisionView } from '../moderation.types';
import { ChatPolicyService } from './chat-policy.service';
import { ModerationAuditService } from './moderation-audit.service';
import { ModerationNotifier } from './moderation-notifier.service';

export type ApplySanctionInput = {
  action: SanctionAction;
  userId: string;
  moderatorId: string;
  statement: string;
  ground: DecisionGround;
  groundReference?: string;
  durationHours?: number;
  report?: Pick<
    Report,
    '_id' | 'targetType' | 'targetId' | 'roomId' | 'snapshot'
  > | null;
};

const HOUR_MS = 60 * 60 * 1000;
/** DSA Art. 20(1): complaints possible for at least six months. */
const APPEAL_WINDOW_MS = 183 * 24 * HOUR_MS;

export function toDecisionView(s: Sanction): DecisionView {
  return {
    id: String(s._id),
    action: s.action,
    ground: s.ground,
    groundReference: s.groundReference ?? '',
    statement: s.statement,
    automated: s.automated === true,
    contentSnapshot: s.contentSnapshot ?? null,
    until: s.until ? new Date(s.until).toISOString() : null,
    active: s.active,
    createdAt: new Date(s.createdAt).toISOString(),
    appealStatus: s.appealStatus ?? 'none',
    appealText: s.appeal?.text ?? null,
    appealResolutionNote: s.appeal?.resolutionNote ?? null,
    appealDeadline: new Date(
      new Date(s.createdAt).getTime() + APPEAL_WINDOW_MS,
    ).toISOString(),
  };
}

/** Applies the side effects of a moderation decision and records it. */
@Injectable()
export class SanctionsService {
  private readonly logger = new Logger(SanctionsService.name);

  constructor(
    @InjectModel(Sanction.name)
    private readonly sanctionModel: Model<Sanction>,
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(UserProfile.name)
    private readonly profileModel: Model<UserProfile>,
    @InjectModel(Message.name) private readonly messageModel: Model<Message>,
    @InjectModel(GameRoom.name, OCI_CONNECTION)
    private readonly roomModel: Model<GameRoom>,
    @InjectModel(GameSession.name, OCI_CONNECTION)
    private readonly sessionModel: Model<GameSession>,
    private readonly chatPolicy: ChatPolicyService,
    private readonly audit: ModerationAuditService,
    private readonly notifier: ModerationNotifier,
    @Optional() private readonly sessions?: SessionRevocationService,
  ) {}

  async apply(input: ApplySanctionInput): Promise<Sanction> {
    if (!Types.ObjectId.isValid(input.userId)) {
      throw new BadRequestException({ code: 'INVALID_USER_ID' });
    }
    if (input.userId === input.moderatorId) {
      throw new ForbiddenException({ code: 'CANNOT_SANCTION_SELF' });
    }
    const user = await this.userModel
      .findById(input.userId)
      .select('role isBlocked')
      .lean<{ role?: string; isBlocked?: boolean } | null>()
      .exec();
    if (!user) throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    if (user.role === 'admin') {
      throw new ForbiddenException({ code: 'CANNOT_SANCTION_ADMIN' });
    }

    const until = this.computeUntil(input.action, input.durationHours);
    await this.applyEffect(input, until);

    const sanction = await this.sanctionModel.create({
      userId: input.userId,
      action: input.action,
      reportId: input.report ? String(input.report._id) : null,
      moderatorId: input.moderatorId,
      until,
      active: ['mute', 'ban'].includes(input.action),
      ground: input.ground,
      groundReference: input.groundReference ?? '',
      statement: input.statement,
      automated: false,
      contentSnapshot: input.report?.snapshot?.content ?? null,
    });

    await this.audit.record({
      actorId: input.moderatorId,
      action: `sanction.${input.action}`,
      reportId: sanction.reportId,
      sanctionId: String(sanction._id),
      targetUserId: input.userId,
      details: { until: until?.toISOString() ?? null, ground: input.ground },
    });
    await this.notifier.notifyDecision(input.userId, String(sanction._id));
    return sanction.toObject();
  }

  private computeUntil(
    action: SanctionAction,
    durationHours: number | undefined,
  ): Date | null {
    if (action === 'mute') {
      const hours = Math.min(
        Math.max(durationHours ?? 24, 1),
        MODERATION_DEFAULTS.maxMuteHours,
      );
      return new Date(Date.now() + hours * HOUR_MS);
    }
    if (action === 'ban' && durationHours) {
      const hours = Math.min(durationHours, MODERATION_DEFAULTS.maxBanHours);
      return new Date(Date.now() + hours * HOUR_MS);
    }
    return null;
  }

  private async applyEffect(
    input: ApplySanctionInput,
    until: Date | null,
  ): Promise<void> {
    const { userId } = input;
    switch (input.action) {
      case 'warn':
        return;
      case 'mute':
        this.chatPolicy.invalidateMute(userId);
        return;
      case 'ban':
        await this.userModel
          .updateOne(
            { _id: { $eq: new Types.ObjectId(userId) } },
            {
              $set: {
                isBlocked: true,
                blockedAt: new Date(),
                blockedReason: `moderation: ${input.statement}`.slice(0, 500),
              },
            },
          )
          .exec();
        await this.sessions?.onAccountBlocked(userId);
        this.logger.log(
          `User ${userId} banned until ${until?.toISOString() ?? 'forever'}`,
        );
        return;
      case 'reset_username': {
        const username = `player_${randomBytes(4).toString('hex')}`;
        const $set = {
          username,
          usernameNormalized: username.toLowerCase(),
          displayName: username,
        };
        await this.userModel
          .updateOne({ _id: { $eq: new Types.ObjectId(userId) } }, { $set })
          .exec();
        await this.profileModel
          .updateOne({ userId: { $eq: new Types.ObjectId(userId) } }, { $set })
          .exec();
        return;
      }
      case 'reset_avatar': {
        const $set = { equippedAvatarId: null };
        await this.userModel
          .updateOne({ _id: { $eq: new Types.ObjectId(userId) } }, { $set })
          .exec();
        await this.profileModel
          .updateOne({ userId: { $eq: new Types.ObjectId(userId) } }, { $set })
          .exec();
        return;
      }
      case 'remove_content':
        await this.removeContent(input);
        return;
    }
  }

  private async removeContent(input: ApplySanctionInput): Promise<void> {
    const report = input.report;
    if (!report) {
      throw new BadRequestException({ code: 'REMOVE_CONTENT_NEEDS_REPORT' });
    }
    if (report.targetType === 'chat_message') {
      if (Types.ObjectId.isValid(report.targetId)) {
        await this.messageModel.deleteOne({ _id: report.targetId }).exec();
      }
      return;
    }
    if (report.targetType === 'room_message' && report.roomId) {
      await this.roomModel
        .updateOne(
          { _id: report.roomId },
          { $pull: { chatLogs: { id: report.targetId } } },
        )
        .exec();
      // In-game chat lives in the live session state.
      await this.sessionModel
        .updateOne(
          { roomId: report.roomId },
          { $pull: { 'state.logs': { id: report.targetId } } },
        )
        .exec();
      return;
    }
    if (report.targetType === 'room' && report.roomId) {
      await this.roomModel
        .updateOne({ _id: report.roomId }, { $set: { name: 'Game room' } })
        .exec();
      return;
    }
    throw new BadRequestException({ code: 'REMOVE_CONTENT_UNSUPPORTED' });
  }

  /** Lift a restriction (appeal reversed or manual). */
  async lift(sanctionId: string, actorId: string): Promise<void> {
    const s = await this.sanctionModel.findById(sanctionId).exec();
    if (!s) throw new NotFoundException({ code: 'SANCTION_NOT_FOUND' });
    if (!s.active) return;
    s.active = false;
    s.liftedAt = new Date();
    await s.save();
    if (s.action === 'mute') this.chatPolicy.invalidateMute(s.userId);
    if (s.action === 'ban') await this.unbanIfNoOtherBan(s.userId, s._id);
    await this.audit.record({
      actorId,
      action: `sanction.lift.${s.action}`,
      sanctionId: String(s._id),
      targetUserId: s.userId,
    });
  }

  private async unbanIfNoOtherBan(
    userId: string,
    exceptId: Types.ObjectId,
  ): Promise<void> {
    const other = await this.sanctionModel
      .exists({
        _id: { $ne: exceptId },
        userId,
        action: 'ban',
        active: true,
      })
      .exec();
    if (other) return;
    await this.userModel
      .updateOne(
        {
          _id: { $eq: new Types.ObjectId(userId) },
          blockedReason: { $regex: '^moderation: ' },
        },
        { $set: { isBlocked: false, blockedAt: null, blockedReason: null } },
      )
      .exec();
    this.sessions?.onAccountUnblocked(userId);
  }

  /** Expire temporary mutes and bans. */
  @Cron(CronExpression.EVERY_10_MINUTES)
  async expireSanctions(): Promise<number> {
    const expired = await this.sanctionModel
      .find({
        active: true,
        action: { $in: ['mute', 'ban'] },
        until: { $ne: null, $lte: new Date() },
      })
      .select('_id')
      .limit(500)
      .lean<{ _id: Types.ObjectId }[]>()
      .exec();
    for (const { _id } of expired) {
      try {
        await this.lift(String(_id), 'system');
      } catch (err) {
        this.logger.warn(`Failed to expire sanction ${String(_id)}: ${err}`);
      }
    }
    return expired.length;
  }

  async listForUser(userId: string): Promise<DecisionView[]> {
    const docs = await this.sanctionModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean<Sanction[]>()
      .exec();
    return docs.map(toDecisionView);
  }

  async submitAppeal(
    userId: string,
    sanctionId: string,
    text: string,
  ): Promise<DecisionView> {
    if (!Types.ObjectId.isValid(sanctionId)) {
      throw new NotFoundException({ code: 'SANCTION_NOT_FOUND' });
    }
    const s = await this.sanctionModel
      .findOne({ _id: { $eq: sanctionId }, userId: { $eq: userId } })
      .exec();
    if (!s) throw new NotFoundException({ code: 'SANCTION_NOT_FOUND' });
    if (s.appealStatus !== 'none') {
      throw new ConflictException({ code: 'APPEAL_ALREADY_SUBMITTED' });
    }
    if (Date.now() - s.createdAt.getTime() > APPEAL_WINDOW_MS) {
      throw new BadRequestException({ code: 'APPEAL_WINDOW_CLOSED' });
    }
    s.appealStatus = 'pending';
    s.appeal = {
      text,
      submittedAt: new Date(),
      resolvedAt: null,
      resolverId: null,
      resolutionNote: null,
    };
    await s.save();
    await this.audit.record({
      actorId: userId,
      action: 'appeal.submitted',
      sanctionId,
      targetUserId: userId,
    });
    return toDecisionView(s.toObject());
  }

  async resolveAppeal(
    sanctionId: string,
    resolverId: string,
    outcome: 'upheld' | 'reversed',
    note: string,
  ): Promise<DecisionView> {
    if (!Types.ObjectId.isValid(sanctionId)) {
      throw new NotFoundException({ code: 'SANCTION_NOT_FOUND' });
    }
    const s = await this.sanctionModel.findById(sanctionId).exec();
    if (!s) throw new NotFoundException({ code: 'SANCTION_NOT_FOUND' });
    if (s.appealStatus !== 'pending' || !s.appeal) {
      throw new ConflictException({ code: 'NO_PENDING_APPEAL' });
    }
    // DSA Art. 20(6): human review. Ideally a different moderator than the
    // original decision; the audit log records who resolved it.
    s.appealStatus = outcome;
    s.appeal = {
      ...s.appeal,
      resolvedAt: new Date(),
      resolverId,
      resolutionNote: note,
    };
    await s.save();
    if (outcome === 'reversed') await this.lift(sanctionId, resolverId);
    await this.audit.record({
      actorId: resolverId,
      action: `appeal.${outcome}`,
      sanctionId,
      targetUserId: s.userId,
    });
    await this.notifier.notifyAppealOutcome(s.userId, sanctionId, outcome);
    return toDecisionView(s.toObject());
  }
}
