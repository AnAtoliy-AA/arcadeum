import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export const ACCOUNT_DELETION_STATUSES = [
  'pending',
  'cancelled',
  'processing',
  'completed',
  'failed',
] as const;
export type AccountDeletionStatus = (typeof ACCOUNT_DELETION_STATUSES)[number];

export const ACCOUNT_DELETION_SOURCES = ['user', 'admin', 'retention'] as const;
export type AccountDeletionSource = (typeof ACCOUNT_DELETION_SOURCES)[number];

/**
 * One row per deletion request. Completed rows are kept (they only carry the
 * pseudonymous user id and timestamps) as the record that an erasure request
 * was honoured, which GDPR Art. 5(2) accountability expects.
 */
@Schema({ timestamps: true, collection: 'account_deletion_requests' })
export class AccountDeletionRequest {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({
    type: String,
    enum: ACCOUNT_DELETION_STATUSES,
    default: 'pending',
    index: true,
  })
  status!: AccountDeletionStatus;

  @Prop({ type: String, enum: ACCOUNT_DELETION_SOURCES, default: 'user' })
  source!: AccountDeletionSource;

  @Prop({ type: Date, required: true })
  requestedAt!: Date;

  @Prop({ type: Date, required: true, index: true })
  scheduledFor!: Date;

  @Prop({ type: Date, default: null })
  cancelledAt?: Date | null;

  @Prop({ type: Date, default: null })
  completedAt?: Date | null;

  /** Optional free-text reason the user gave (trimmed, max 500 chars). */
  @Prop({ type: String, default: null, maxlength: 500 })
  reason?: string | null;

  /** Last processing error, for the admin view. Never contains PII. */
  @Prop({ type: String, default: null })
  lastError?: string | null;

  /** Per-collection counts from the erasure run, for the admin audit view. */
  @Prop({ type: Object, default: null })
  summary?: Record<string, number> | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export type AccountDeletionRequestDocument = AccountDeletionRequest & Document;
export const AccountDeletionRequestSchema = SchemaFactory.createForClass(
  AccountDeletionRequest,
);

// At most one pending request per user.
AccountDeletionRequestSchema.index(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'pending' },
    name: 'one_pending_request_per_user',
  },
);
