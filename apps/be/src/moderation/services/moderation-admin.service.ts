import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, type QueryFilter } from 'mongoose';
import { User } from '../../auth/schemas/user.schema';
import { Report } from '../schemas/report.schema';
import { Sanction } from '../schemas/sanction.schema';
import { REPORT_STATUSES, type ReportStatus } from '../moderation.constants';
import type { ListReportsDto } from '../dto/report.dto';
import type { ModerationActionDto } from '../dto/moderation-action.dto';
import type {
  AdminDecisionView,
  AdminReportView,
  AdminReportsPage,
} from '../moderation.types';
import { SanctionsService, toDecisionView } from './sanctions.service';
import { ModerationAuditService } from './moderation-audit.service';
import { ModerationNotifier } from './moderation-notifier.service';
import { eqString } from '../../common/utils/mongo-eq.util';

type NameLean = {
  _id: Types.ObjectId;
  username?: string;
  displayName?: string;
};

@Injectable()
export class ModerationAdminService {
  constructor(
    @InjectModel(Report.name) private readonly reportModel: Model<Report>,
    @InjectModel(Sanction.name)
    private readonly sanctionModel: Model<Sanction>,
    @InjectModel(User.name) private readonly userModel: Model<User>,
    private readonly sanctions: SanctionsService,
    private readonly audit: ModerationAuditService,
    private readonly notifier: ModerationNotifier,
  ) {}

  async list(dto: ListReportsDto): Promise<AdminReportsPage> {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 25;
    const query: QueryFilter<Report> = {};
    if (dto.status) query.status = eqString<Report['status']>(dto.status);
    if (dto.targetType) {
      query.targetType = eqString<Report['targetType']>(dto.targetType);
    }
    if (dto.reason) query.reason = eqString<Report['reason']>(dto.reason);
    if (dto.targetUserId) {
      query.targetUserId = { $eq: String(dto.targetUserId) };
    }

    const [docs, total, grouped] = await Promise.all([
      this.reportModel
        .find(query)
        .sort({ createdAt: dto.status === 'open' ? 1 : -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<Report[]>()
        .exec(),
      this.reportModel.countDocuments(query).exec(),
      this.reportModel
        .aggregate<{ _id: ReportStatus; n: number }>([
          { $group: { _id: '$status', n: { $sum: 1 } } },
        ])
        .exec(),
    ]);
    const counts = Object.fromEntries(
      REPORT_STATUSES.map((s) => [s, 0]),
    ) as Record<ReportStatus, number>;
    for (const g of grouped) counts[g._id] = g.n;

    const names = await this.loadNames(docs);
    return {
      items: docs.map((d) => this.toView(d, names)),
      total,
      page,
      limit,
      counts,
    };
  }

  async get(id: string): Promise<AdminReportView> {
    const doc = await this.findReport(id);
    const names = await this.loadNames([doc]);
    const relatedOpenCount = doc.targetUserId
      ? await this.reportModel
          .countDocuments({
            targetUserId: doc.targetUserId,
            status: 'open',
            _id: { $ne: doc._id },
          })
          .exec()
      : 0;
    return { ...this.toView(doc, names), relatedOpenCount };
  }

  async act(
    id: string,
    moderatorId: string,
    dto: ModerationActionDto,
  ): Promise<AdminReportView> {
    const report = await this.findReport(id);
    if (report.status !== 'open') {
      throw new ConflictException({ code: 'REPORT_ALREADY_RESOLVED' });
    }

    let sanctionId: string | null = null;
    if (dto.action !== 'dismiss') {
      const targetUserId = report.targetUserId ?? dto.targetUserId ?? null;
      if (!targetUserId) {
        throw new BadRequestException({ code: 'REPORT_HAS_NO_TARGET_USER' });
      }
      if (!report.targetUserId) {
        await this.reportModel
          .updateOne({ _id: report._id }, { $set: { targetUserId } })
          .exec();
        report.targetUserId = targetUserId;
      }
      const sanction = await this.sanctions.apply({
        action: dto.action,
        userId: targetUserId,
        moderatorId,
        statement: dto.statement ?? '',
        ground: dto.ground ?? 'terms_violation',
        groundReference: dto.groundReference,
        durationHours: dto.durationHours,
        report,
      });
      sanctionId = String(sanction._id);
    }

    const status: ReportStatus =
      dto.action === 'dismiss' ? 'dismissed' : 'actioned';
    const update: Record<string, unknown> = {
      status,
      resolution: {
        action: dto.action,
        moderatorId,
        resolvedAt: new Date(),
        sanctionId,
      },
    };
    const push = dto.note
      ? {
          notes: {
            authorId: moderatorId,
            text: dto.note,
            createdAt: new Date(),
          },
        }
      : undefined;
    await this.reportModel
      .updateOne(
        { _id: report._id, status: 'open' },
        push ? { $set: update, $push: push } : { $set: update },
      )
      .exec();

    await this.audit.record({
      actorId: moderatorId,
      action: `report.${dto.action}`,
      reportId: String(report._id),
      sanctionId,
      targetUserId: report.targetUserId,
    });
    if (report.reporterId) {
      await this.notifier.notifyReportOutcome(
        report.reporterId,
        report.reference,
        status === 'dismissed' ? 'no_action' : 'action_taken',
      );
    }
    return this.get(id);
  }

  async addNote(
    id: string,
    authorId: string,
    text: string,
  ): Promise<AdminReportView> {
    const report = await this.findReport(id);
    await this.reportModel
      .updateOne(
        { _id: report._id },
        { $push: { notes: { authorId, text, createdAt: new Date() } } },
      )
      .exec();
    await this.audit.record({
      actorId: authorId,
      action: 'report.note',
      reportId: String(report._id),
      targetUserId: report.targetUserId,
    });
    return this.get(id);
  }

  async listDecisions(filter: {
    appealStatus?: string;
    userId?: string;
  }): Promise<AdminDecisionView[]> {
    const query: QueryFilter<Sanction> = {};
    if (filter.appealStatus) {
      query.appealStatus = eqString<Sanction['appealStatus']>(
        filter.appealStatus,
      );
    }
    if (filter.userId) query.userId = { $eq: String(filter.userId) };
    const docs = await this.sanctionModel
      .find(query)
      .sort({ updatedAt: -1 })
      .limit(200)
      .lean<Sanction[]>()
      .exec();
    const names = await this.namesFor(docs.map((d) => d.userId));
    return docs.map((d) => ({
      ...toDecisionView(d),
      userId: d.userId,
      userName: names.get(d.userId) ?? null,
      moderatorId: d.moderatorId,
      reportId: d.reportId,
    }));
  }

  private async findReport(id: string): Promise<Report> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException({ code: 'REPORT_NOT_FOUND' });
    }
    const doc = await this.reportModel
      .findById(id)
      .lean<Report | null>()
      .exec();
    if (!doc) throw new NotFoundException({ code: 'REPORT_NOT_FOUND' });
    return doc;
  }

  private async loadNames(docs: Report[]): Promise<Map<string, string>> {
    const ids = docs.flatMap((d) => [d.reporterId, d.targetUserId]);
    return this.namesFor(ids.filter((v): v is string => Boolean(v)));
  }

  private async namesFor(ids: string[]): Promise<Map<string, string>> {
    const valid = [...new Set(ids)].filter((id) => Types.ObjectId.isValid(id));
    if (valid.length === 0) return new Map();
    const users = await this.userModel
      .find({ _id: { $in: valid } })
      .select('username displayName')
      .lean<NameLean[]>()
      .exec();
    return new Map(
      users.map((u) => [String(u._id), u.displayName || u.username || '']),
    );
  }

  private toView(d: Report, names: Map<string, string>): AdminReportView {
    return {
      id: String(d._id),
      reference: d.reference,
      reporterId: d.reporterId,
      reporterName: d.reporterId ? (names.get(d.reporterId) ?? null) : null,
      targetType: d.targetType,
      targetId: d.targetId,
      targetUserId: d.targetUserId,
      targetUserName: d.targetUserId
        ? (names.get(d.targetUserId) ?? null)
        : null,
      roomId: d.roomId,
      chatId: d.chatId,
      reason: d.reason,
      details: d.details ?? '',
      snapshot: d.snapshot
        ? {
            ...d.snapshot,
            capturedAt: new Date(d.snapshot.capturedAt).toISOString(),
          }
        : null,
      notice: d.notice ?? null,
      status: d.status,
      resolution: d.resolution
        ? {
            action: d.resolution.action,
            moderatorId: d.resolution.moderatorId,
            resolvedAt: new Date(d.resolution.resolvedAt).toISOString(),
            sanctionId: d.resolution.sanctionId ?? null,
          }
        : null,
      notes: (d.notes ?? []).map((n) => ({
        ...n,
        createdAt: new Date(n.createdAt).toISOString(),
      })),
      createdAt: new Date(d.createdAt).toISOString(),
    };
  }
}
