import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  REPORT_REASONS,
  REPORT_STATUSES,
  REPORT_TARGET_TYPES,
  type ModerationAction,
  type ReportReason,
  type ReportStatus,
  type ReportTargetType,
} from '../moderation.constants';

/** Frozen copy of the reported content at report time (DSA evidence). */
export interface ReportSnapshot {
  content?: string | null;
  senderName?: string | null;
  username?: string | null;
  displayName?: string | null;
  avatarId?: string | null;
  roomName?: string | null;
  sentAt?: string | null;
  capturedAt: Date;
}

/** Data supplied by an Art. 16 notifier. */
export interface NoticeSubmitter {
  name: string | null;
  email: string | null;
  location: string;
  goodFaith: boolean;
  isAuthority: boolean;
  locale: string | null;
}

export interface ReportNote {
  authorId: string;
  text: string;
  createdAt: Date;
}

export interface ReportResolution {
  action: ModerationAction;
  moderatorId: string;
  resolvedAt: Date;
  sanctionId: string | null;
}

@Schema({ timestamps: true, collection: 'moderation_reports' })
export class Report {
  declare _id: Types.ObjectId;

  /** Short human-friendly reference shown to reporters and notifiers. */
  @Prop({ required: true, unique: true })
  reference!: string;

  @Prop({ type: String, default: null, index: true })
  reporterId!: string | null;

  @Prop({ type: String, enum: REPORT_TARGET_TYPES, required: true })
  targetType!: ReportTargetType;

  @Prop({ type: String, required: true })
  targetId!: string;

  /** The user responsible for the reported content, when known. */
  @Prop({ type: String, default: null, index: true })
  targetUserId!: string | null;

  @Prop({ type: String, default: null })
  roomId!: string | null;

  @Prop({ type: String, default: null })
  chatId!: string | null;

  @Prop({ type: String, enum: REPORT_REASONS, required: true })
  reason!: ReportReason;

  @Prop({ type: String, default: '' })
  details!: string;

  @Prop({ type: Object, default: null })
  snapshot!: ReportSnapshot | null;

  @Prop({ type: Object, default: null })
  notice!: NoticeSubmitter | null;

  @Prop({ type: String, enum: REPORT_STATUSES, default: 'open', index: true })
  status!: ReportStatus;

  @Prop({ type: Object, default: null })
  resolution!: ReportResolution | null;

  @Prop({ type: [Object], default: [] })
  notes!: ReportNote[];

  createdAt!: Date;
  updatedAt!: Date;
}

export type ReportDocument = HydratedDocument<Report>;
export const ReportSchema = SchemaFactory.createForClass(Report);

ReportSchema.index({ status: 1, createdAt: -1 });
ReportSchema.index({ reporterId: 1, createdAt: -1 });
ReportSchema.index({ reporterId: 1, targetType: 1, targetId: 1, status: 1 });
