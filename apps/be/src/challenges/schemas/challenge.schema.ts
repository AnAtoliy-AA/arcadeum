import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export const CHALLENGE_SOURCES = [
  'post_game',
  'room',
  'lobby',
  'share',
] as const;
export type ChallengeSource = (typeof CHALLENGE_SOURCES)[number];

/**
 * A shareable "challenge a friend" link. The public URL carries only the
 * opaque `token`: no user id, name or room id ever appears in the link.
 */
@Schema({ timestamps: true })
export class Challenge extends Document {
  declare _id: Types.ObjectId;

  @Prop({ required: true, unique: true, index: true })
  token: string;

  @Prop({ required: true, index: true })
  roomId: string;

  @Prop({ required: true })
  gameId: string;

  /** Room invite code, resolved server-side so the link stays opaque. */
  @Prop({ type: String })
  inviteCode?: string;

  @Prop({ required: true, index: true })
  inviterId: string;

  /** Guests can invite too, but only registered inviters earn the reward. */
  @Prop({ type: Boolean, default: false })
  inviterIsGuest: boolean;

  @Prop({
    required: true,
    type: String,
    enum: CHALLENGE_SOURCES,
    default: 'share',
  })
  source: ChallengeSource;

  /** TTL index below removes the document shortly after this moment. */
  @Prop({ required: true, type: Date })
  expiresAt: Date;

  /** Link opens by someone other than the inviter. */
  @Prop({ type: Number, default: 0 })
  acceptCount: number;

  /** A friend (not the inviter) finished a game in the challenge room. */
  @Prop({ type: Date, default: null })
  completedAt: Date | null;

  @Prop({ type: Date, default: null })
  rewardedAt: Date | null;

  @Prop({ type: Number, default: 0 })
  rewardCoins: number;

  createdAt: Date;
  updatedAt: Date;
}

export const ChallengeSchema = SchemaFactory.createForClass(Challenge);
ChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 86400 });
ChallengeSchema.index({ inviterId: 1, createdAt: -1 });
ChallengeSchema.index({ roomId: 1, completedAt: 1 });
ChallengeSchema.index({ inviterId: 1, rewardedAt: -1 });
