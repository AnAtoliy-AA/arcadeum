import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  APPEAL_STATUSES,
  DECISION_GROUNDS,
  SANCTION_ACTIONS,
  type AppealStatus,
  type DecisionGround,
  type SanctionAction,
} from '../moderation.constants';

export interface SanctionAppeal {
  text: string;
  submittedAt: Date;
  resolvedAt: Date | null;
  resolverId: string | null;
  resolutionNote: string | null;
}

/**
 * A moderation decision against a user. Doubles as the DSA Art. 17
 * statement of reasons shown to the affected user.
 */
@Schema({ timestamps: true, collection: 'moderation_sanctions' })
export class Sanction {
  declare _id: Types.ObjectId;

  @Prop({ type: String, required: true, index: true })
  userId!: string;

  @Prop({ type: String, enum: SANCTION_ACTIONS, required: true })
  action!: SanctionAction;

  @Prop({ type: String, default: null })
  reportId!: string | null;

  @Prop({ type: String, required: true })
  moderatorId!: string;

  /** End of a temporary restriction (mute/ban); null means permanent or n/a. */
  @Prop({ type: Date, default: null })
  until!: Date | null;

  @Prop({ type: Boolean, default: true })
  active!: boolean;

  @Prop({ type: Date, default: null })
  liftedAt!: Date | null;

  @Prop({ type: String, enum: DECISION_GROUNDS, required: true })
  ground!: DecisionGround;

  /** Terms clause or legal provision the decision relies on. */
  @Prop({ type: String, default: '' })
  groundReference!: string;

  /** Facts and circumstances, written for the affected user. */
  @Prop({ type: String, required: true })
  statement!: string;

  /** DSA Art. 17(3)(c): whether automated means were used. */
  @Prop({ type: Boolean, default: false })
  automated!: boolean;

  @Prop({ type: String, default: null })
  contentSnapshot!: string | null;

  @Prop({ type: String, enum: APPEAL_STATUSES, default: 'none' })
  appealStatus!: AppealStatus;

  @Prop({ type: Object, default: null })
  appeal!: SanctionAppeal | null;

  createdAt!: Date;
  updatedAt!: Date;
}

export type SanctionDocument = HydratedDocument<Sanction>;
export const SanctionSchema = SchemaFactory.createForClass(Sanction);

SanctionSchema.index({ userId: 1, action: 1, active: 1, until: 1 });
SanctionSchema.index({ appealStatus: 1, updatedAt: -1 });
SanctionSchema.index({ action: 1, active: 1, until: 1 });
