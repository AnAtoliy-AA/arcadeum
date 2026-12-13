import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

/** Append-only trail of every moderator action. */
@Schema({
  timestamps: { createdAt: true, updatedAt: false },
  collection: 'moderation_audit_log',
})
export class ModerationAudit {
  declare _id: Types.ObjectId;

  /** Moderator id, or "system" for automatic actions (e.g. expiry). */
  @Prop({ type: String, required: true })
  actorId!: string;

  @Prop({ type: String, required: true })
  action!: string;

  @Prop({ type: String, default: null, index: true })
  reportId!: string | null;

  @Prop({ type: String, default: null })
  sanctionId!: string | null;

  @Prop({ type: String, default: null, index: true })
  targetUserId!: string | null;

  @Prop({ type: Object, default: {} })
  details!: Record<string, unknown>;

  createdAt!: Date;
}

export type ModerationAuditDocument = HydratedDocument<ModerationAudit>;
export const ModerationAuditSchema =
  SchemaFactory.createForClass(ModerationAudit);

ModerationAuditSchema.index({ createdAt: -1 });
