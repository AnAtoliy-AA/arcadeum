import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * First come first served registry of guest ids that were signed by the
 * server. A legacy (unsigned) id can be claimed once; after that only its
 * signature proves ownership, so a leaked id cannot be claimed again.
 */
@Schema({ timestamps: true, collection: 'guest_id_claims' })
export class GuestIdClaim extends Document {
  declare _id: Types.ObjectId;

  @Prop({ required: true, unique: true })
  guestId: string;

  /** 'new' when minted by the server, 'legacy' when adopted from a client. */
  @Prop({ required: true, type: String, enum: ['new', 'legacy'] })
  origin: 'new' | 'legacy';
}

export const GuestIdClaimSchema = SchemaFactory.createForClass(GuestIdClaim);
// Forget claims after about 14 months without a re-issue.
GuestIdClaimSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 425 },
);
