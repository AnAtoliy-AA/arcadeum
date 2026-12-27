import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../../auth/schemas/user.schema';
import { Message } from '../../chat/schemas/message.schema';
import { GameRoom } from '../../games/schemas/game-room.schema';
import { GameSession } from '../../games/schemas/game-session.schema';
import { OCI_CONNECTION } from '../../common/providers/mongo-connections.provider';
import { Report, type ReportSnapshot } from '../schemas/report.schema';
import {
  MAX_SNAPSHOT_LENGTH,
  type ReportStatus,
  type ReportTargetType,
} from '../moderation.constants';
import type {
  CreateReportDto,
  IllegalContentNoticeDto,
} from '../dto/report.dto';
import type {
  CreateReportResult,
  MyReportView,
  NoticeReceipt,
  NoticeStatusView,
  ReportOutcome,
} from '../moderation.types';
import { generateReportReference } from '../lib/report-reference';
import { eqString } from '../../common/utils/mongo-eq.util';
import { ModerationSettingsService } from './moderation-settings.service';

type ResolvedTarget = {
  targetUserId: string | null;
  roomId: string | null;
  chatId: string | null;
  snapshot: ReportSnapshot;
};

type ChatLogLean = {
  id: string;
  type?: string;
  senderId?: string | null;
  senderName?: string | null;
  message: string;
  scope?: string;
  createdAt?: string;
};

type UserLean = {
  _id: Types.ObjectId;
  username?: string;
  displayName?: string;
  equippedAvatarId?: string | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const outcomeOf = (status: ReportStatus): ReportOutcome =>
  status === 'open'
    ? 'pending'
    : status === 'dismissed'
      ? 'no_action'
      : 'action_taken';
const clip = (s: string | null | undefined): string | null =>
  typeof s === 'string' ? s.slice(0, MAX_SNAPSHOT_LENGTH) : null;

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Report.name) private readonly reportModel: Model<Report>,
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Message.name) private readonly messageModel: Model<Message>,
    @InjectModel(GameRoom.name, OCI_CONNECTION)
    private readonly roomModel: Model<GameRoom>,
    @InjectModel(GameSession.name, OCI_CONNECTION)
    private readonly sessionModel: Model<GameSession>,
    private readonly settings: ModerationSettingsService,
  ) {}

  async createReport(
    reporterId: string,
    dto: CreateReportDto,
  ): Promise<CreateReportResult> {
    const existing = await this.reportModel
      .findOne({
        reporterId: { $eq: reporterId },
        targetType: eqString<Report['targetType']>(dto.targetType),
        targetId: { $eq: String(dto.targetId) },
        status: 'open',
      })
      .select('reference')
      .lean<{ _id: Types.ObjectId; reference: string } | null>()
      .exec();
    if (existing) {
      return {
        id: String(existing._id),
        reference: existing.reference,
        duplicate: true,
      };
    }

    const { maxReportsPerDay } = await this.settings.get();
    const recent = await this.reportModel
      .countDocuments({
        reporterId,
        createdAt: { $gt: new Date(Date.now() - DAY_MS) },
      })
      .exec();
    if (recent >= maxReportsPerDay) {
      throw new HttpException(
        { code: 'REPORT_LIMIT_REACHED' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const target = await this.resolveTarget(reporterId, dto);
    if (target.targetUserId === reporterId) {
      throw new BadRequestException({ code: 'CANNOT_REPORT_SELF' });
    }

    const created = await this.reportModel.create({
      reference: generateReportReference('R'),
      reporterId,
      targetType: dto.targetType,
      targetId: dto.targetId,
      targetUserId: target.targetUserId,
      roomId: target.roomId,
      chatId: target.chatId,
      reason: dto.reason,
      details: dto.details ?? '',
      snapshot: target.snapshot,
      status: 'open',
    });
    return {
      id: String(created._id),
      reference: created.reference,
      duplicate: false,
    };
  }

  async submitNotice(dto: IllegalContentNoticeDto): Promise<NoticeReceipt> {
    // DSA Art. 16(2)(c): name and email may be omitted only for child
    // sexual abuse material notices.
    const anonymousAllowed = dto.reason === 'child_safety';
    if (!anonymousAllowed && (!dto.name || !dto.email)) {
      throw new BadRequestException({ code: 'NOTICE_CONTACT_REQUIRED' });
    }
    const created = await this.reportModel.create({
      reference: generateReportReference('N'),
      reporterId: null,
      targetType: 'illegal_content_notice' satisfies ReportTargetType,
      targetId: dto.location.slice(0, 2048),
      reason: dto.reason,
      details: dto.explanation,
      snapshot: null,
      notice: {
        name: dto.name ?? null,
        email: dto.email ?? null,
        location: dto.location,
        goodFaith: dto.goodFaith,
        isAuthority: dto.isAuthority === true,
        locale: dto.locale ?? null,
      },
      status: 'open',
    });
    return {
      reference: created.reference,
      receivedAt: created.createdAt.toISOString(),
    };
  }

  /** Public status lookup for notifiers (DSA Art. 16(5)). */
  async getNoticeStatus(reference: string): Promise<NoticeStatusView> {
    const doc = await this.reportModel
      .findOne({ reference, targetType: 'illegal_content_notice' })
      .select('reference status createdAt resolution')
      .lean<Report | null>()
      .exec();
    if (!doc) throw new NotFoundException({ code: 'NOTICE_NOT_FOUND' });
    return {
      reference: doc.reference,
      status: doc.status,
      outcome: outcomeOf(doc.status),
      receivedAt: new Date(doc.createdAt).toISOString(),
      resolvedAt: doc.resolution?.resolvedAt
        ? new Date(doc.resolution.resolvedAt).toISOString()
        : null,
    };
  }

  async listMine(reporterId: string): Promise<MyReportView[]> {
    const docs = await this.reportModel
      .find({ reporterId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean<Report[]>()
      .exec();
    return docs.map((d) => ({
      id: String(d._id),
      reference: d.reference,
      targetType: d.targetType,
      reason: d.reason,
      status: d.status,
      outcome: outcomeOf(d.status),
      createdAt: d.createdAt.toISOString(),
      resolvedAt: d.resolution?.resolvedAt
        ? new Date(d.resolution.resolvedAt).toISOString()
        : null,
    }));
  }

  /** In-game chat lives in the live session's state.logs (OCI). */
  private async findSessionLog(
    roomId: string,
    logId: string,
  ): Promise<ChatLogLean | null> {
    const session = await this.sessionModel
      .findOne({ roomId })
      .select('state.logs')
      .lean<{ state?: { logs?: ChatLogLean[] } } | null>()
      .exec();
    const log = (session?.state?.logs ?? []).find(
      (l) => l.id === logId && l.type === 'message',
    );
    return log && typeof log.senderId === 'string' ? log : null;
  }

  private async findUser(id: string): Promise<UserLean> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException({ code: 'REPORT_TARGET_NOT_FOUND' });
    }
    const user = await this.userModel
      .findById(id)
      .select('username displayName equippedAvatarId')
      .lean<UserLean | null>()
      .exec();
    if (!user) throw new NotFoundException({ code: 'REPORT_TARGET_NOT_FOUND' });
    return user;
  }

  private async resolveTarget(
    reporterId: string,
    dto: CreateReportDto,
  ): Promise<ResolvedTarget> {
    const capturedAt = new Date();
    switch (dto.targetType) {
      case 'user':
      case 'profile': {
        const user = await this.findUser(dto.targetId);
        return {
          targetUserId: String(user._id),
          roomId: null,
          chatId: null,
          snapshot: {
            username: user.username ?? null,
            displayName: user.displayName ?? null,
            avatarId: user.equippedAvatarId ?? null,
            capturedAt,
          },
        };
      }
      case 'chat_message': {
        if (!Types.ObjectId.isValid(dto.targetId)) {
          throw new NotFoundException({ code: 'REPORT_TARGET_NOT_FOUND' });
        }
        const msg = await this.messageModel
          .findById(dto.targetId)
          .lean<Message | null>()
          .exec();
        if (!msg) {
          throw new NotFoundException({ code: 'REPORT_TARGET_NOT_FOUND' });
        }
        // Only participants of the conversation may report its messages.
        const canSee =
          msg.senderId === reporterId ||
          (msg.receiverIds ?? []).includes(reporterId);
        if (!canSee)
          throw new ForbiddenException({ code: 'NOT_A_PARTICIPANT' });
        return {
          targetUserId: msg.senderId,
          roomId: null,
          chatId: msg.chatId,
          snapshot: {
            content: clip(msg.content),
            senderName: msg.senderUsername ?? null,
            sentAt: msg.timestamp
              ? new Date(msg.timestamp).toISOString()
              : null,
            capturedAt,
          },
        };
      }
      case 'room_message':
      case 'room': {
        const roomId = dto.targetType === 'room' ? dto.targetId : dto.roomId;
        if (!roomId || !Types.ObjectId.isValid(roomId)) {
          throw new BadRequestException({ code: 'ROOM_ID_REQUIRED' });
        }
        const room = await this.roomModel
          .findById(roomId)
          .select('name hostId participants chatLogs')
          .lean<GameRoom | null>()
          .exec();
        if (!room) {
          throw new NotFoundException({ code: 'REPORT_TARGET_NOT_FOUND' });
        }
        if (dto.targetType === 'room') {
          return {
            targetUserId: room.hostId ?? null,
            roomId,
            chatId: null,
            snapshot: { roomName: clip(room.name), capturedAt },
          };
        }
        const entry =
          (room.chatLogs ?? []).find((l) => l.id === dto.targetId) ??
          (await this.findSessionLog(roomId, dto.targetId));
        if (!entry) {
          throw new NotFoundException({ code: 'REPORT_TARGET_NOT_FOUND' });
        }
        // Non-public scopes are only visible to members of the room.
        const isMember =
          room.hostId === reporterId ||
          (room.participants ?? []).some((p) => p.userId === reporterId);
        if (!isMember && entry.scope !== 'all') {
          throw new ForbiddenException({ code: 'NOT_A_PARTICIPANT' });
        }
        return {
          targetUserId: entry.senderId ?? null,
          roomId,
          chatId: null,
          snapshot: {
            content: clip(entry.message),
            senderName: entry.senderName ?? null,
            roomName: clip(room.name),
            sentAt: entry.createdAt ?? null,
            capturedAt,
          },
        };
      }
      default:
        throw new BadRequestException({ code: 'INVALID_TARGET_TYPE' });
    }
  }
}
