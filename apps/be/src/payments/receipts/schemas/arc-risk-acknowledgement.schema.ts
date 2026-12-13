import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

/**
 * One row per user and risk-notice version: the buyer acknowledged the ARC
 * risk disclaimer, that nothing is investment advice, and declared 18+.
 */
@Schema({ collection: 'arc_risk_acknowledgements', timestamps: true })
export class ArcRiskAcknowledgement {
  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  userId!: Types.ObjectId | null;

  @Prop({ type: String, maxlength: 64 })
  userPseudonym?: string;

  @Prop({ type: String, required: true, maxlength: 32 })
  version!: string;

  @Prop({ type: Date, required: true })
  acknowledgedAt!: Date;

  @Prop({ type: Boolean, required: true })
  adultConfirmed!: boolean;

  @Prop({ type: Date, required: true, index: true })
  retainUntil!: Date;
}

export type ArcRiskAcknowledgementDocument =
  HydratedDocument<ArcRiskAcknowledgement>;
export const ArcRiskAcknowledgementSchema = SchemaFactory.createForClass(
  ArcRiskAcknowledgement,
);
// Unique per live user and version; pseudonymised rows (userId null) are
// excluded so several deleted accounts never collide.
ArcRiskAcknowledgementSchema.index(
  { userId: 1, version: 1 },
  { unique: true, partialFilterExpression: { userId: { $type: 'objectId' } } },
);
