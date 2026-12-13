import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ModerationAudit } from '../schemas/moderation-audit.schema';
import type { AuditEntryView } from '../moderation.types';

export type AuditInput = {
  actorId: string;
  action: string;
  reportId?: string | null;
  sanctionId?: string | null;
  targetUserId?: string | null;
  details?: Record<string, unknown>;
};

@Injectable()
export class ModerationAuditService {
  private readonly logger = new Logger(ModerationAuditService.name);

  constructor(
    @InjectModel(ModerationAudit.name)
    private readonly auditModel: Model<ModerationAudit>,
  ) {}

  async record(input: AuditInput): Promise<void> {
    try {
      await this.auditModel.create({
        actorId: input.actorId,
        action: input.action,
        reportId: input.reportId ?? null,
        sanctionId: input.sanctionId ?? null,
        targetUserId: input.targetUserId ?? null,
        details: input.details ?? {},
      });
    } catch (err) {
      // Never fail a moderation action because the audit write failed, but
      // make the gap loud.
      this.logger.error(`Audit write failed: ${String(err)}`);
    }
  }

  async list(filter: {
    reportId?: string;
    targetUserId?: string;
    limit?: number;
  }): Promise<AuditEntryView[]> {
    const query: Record<string, string> = {};
    if (filter.reportId) query.reportId = filter.reportId;
    if (filter.targetUserId) query.targetUserId = filter.targetUserId;
    const docs = await this.auditModel
      .find(query)
      .sort({ createdAt: -1 })
      .limit(Math.min(filter.limit ?? 100, 500))
      .lean<ModerationAudit[]>()
      .exec();
    return docs.map((d) => ({
      id: String(d._id),
      actorId: d.actorId,
      action: d.action,
      reportId: d.reportId,
      sanctionId: d.sanctionId,
      targetUserId: d.targetUserId,
      details: d.details ?? {},
      createdAt: d.createdAt.toISOString(),
    }));
  }
}
