import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import type { AgeBand } from '../lib/age-policy.types';

/**
 * Guest (anonymous id) age confirmation. Only the resulting band is kept,
 * never the birth date, and the record expires via a TTL index.
 */
@Schema({ collection: 'guest_age_confirmations', timestamps: true })
export class GuestAgeConfirmation {
  @Prop({ type: String, required: true, unique: true, index: true })
  guestId!: string;

  @Prop({ type: String, required: true })
  band!: AgeBand;

  /** Lower-bound age at confirmation time (no birth date stored). */
  @Prop({ type: Number, default: null })
  ageAtConfirmation!: number | null;

  @Prop({ type: Date, required: true })
  expiresAt!: Date;
}

export type GuestAgeConfirmationDocument =
  HydratedDocument<GuestAgeConfirmation>;
export const GuestAgeConfirmationSchema =
  SchemaFactory.createForClass(GuestAgeConfirmation);

GuestAgeConfirmationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
