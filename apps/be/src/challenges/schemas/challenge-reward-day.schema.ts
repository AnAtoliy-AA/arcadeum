import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * Per inviter, per UTC day reward counter. The cap is enforced with a single
 * conditional `$inc` on this document, so parallel completions on several
 * rooms can never push the total above the configured daily cap.
 */
@Schema({ timestamps: true, collection: 'challenge_reward_days' })
export class ChallengeRewardDay extends Document {
  declare _id: Types.ObjectId;

  @Prop({ required: true })
  inviterId: string;

  /** UTC day, `YYYY-MM-DD`. */
  @Prop({ required: true })
  day: string;

  @Prop({ type: Number, default: 0 })
  total: number;

  /** Removes old counters; they only matter for the current day. */
  @Prop({ required: true, type: Date })
  expiresAt: Date;
}

export const ChallengeRewardDaySchema =
  SchemaFactory.createForClass(ChallengeRewardDay);
ChallengeRewardDaySchema.index({ inviterId: 1, day: 1 }, { unique: true });
ChallengeRewardDaySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
