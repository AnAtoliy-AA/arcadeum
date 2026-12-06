import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export const TERMS_ACCEPTANCE_SOURCES = ['signup', 'prompt'] as const;
export type TermsAcceptanceSource = (typeof TERMS_ACCEPTANCE_SOURCES)[number];

/**
 * One record per Terms version a user accepted. Kept as an append-only
 * history so we can show which version applied at any time.
 */
@Schema({ timestamps: true, collection: 'terms_acceptances' })
export class TermsAcceptance {
  @Prop({ type: String, required: true, index: true })
  userId!: string;

  /** Terms version (YYYY-MM-DD) shown to the user when they accepted. */
  @Prop({ type: String, required: true })
  version!: string;

  @Prop({ type: String, required: true, enum: TERMS_ACCEPTANCE_SOURCES })
  source!: TermsAcceptanceSource;

  @Prop({ type: Date, required: true })
  acceptedAt!: Date;
}

export type TermsAcceptanceDocument = HydratedDocument<TermsAcceptance>;
export const TermsAcceptanceSchema =
  SchemaFactory.createForClass(TermsAcceptance);
TermsAcceptanceSchema.index({ userId: 1, acceptedAt: -1 });
