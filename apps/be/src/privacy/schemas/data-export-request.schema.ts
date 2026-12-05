import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export const DATA_EXPORT_STATUSES = [
  'pending',
  'processing',
  'ready',
  'failed',
  'expired',
] as const;
export type DataExportStatus = (typeof DATA_EXPORT_STATUSES)[number];

/**
 * A personal data export (GDPR Art. 15 / 20, CCPA right to know). The file
 * is generated asynchronously, stored gzip-compressed, and downloadable via
 * an expiring single-purpose link. The payload is dropped on expiry.
 */
@Schema({ timestamps: true, collection: 'data_export_requests' })
export class DataExportRequest {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({
    type: String,
    enum: DATA_EXPORT_STATUSES,
    default: 'pending',
    index: true,
  })
  status!: DataExportStatus;

  @Prop({ type: Date, required: true })
  requestedAt!: Date;

  @Prop({ type: Date, default: null })
  completedAt?: Date | null;

  /** When the download link stops working and the payload is deleted. */
  @Prop({ type: Date, default: null, index: true })
  expiresAt?: Date | null;

  /** sha256 of the download token; the raw token is only shown once. */
  @Prop({ type: String, default: null, index: true, sparse: true })
  tokenHash?: string | null;

  /** gzip-compressed JSON document. Never returned by list endpoints. */
  @Prop({ type: Buffer, default: null, select: false })
  payload?: Buffer | null;

  @Prop({ type: Number, default: null })
  sizeBytes?: number | null;

  @Prop({ type: String, default: null })
  lastError?: string | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export type DataExportRequestDocument = DataExportRequest & Document;
export const DataExportRequestSchema =
  SchemaFactory.createForClass(DataExportRequest);
