import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes, Types } from 'mongoose';

export const GAME_SESSION_STATUS_VALUES = [
  'waiting',
  'active',
  'completed',
] as const;
export type GameSessionStatus = (typeof GAME_SESSION_STATUS_VALUES)[number];

@Schema({ timestamps: true })
export class GameSession extends Document {
  declare _id: Types.ObjectId;

  @Prop({ required: true, unique: true })
  roomId: string;

  @Prop({ required: true })
  gameId: string;

  @Prop({ required: true })
  engine: string;

  @Prop({
    required: true,
    type: String,
    enum: GAME_SESSION_STATUS_VALUES,
    default: 'waiting',
  })
  status: GameSessionStatus;

  @Prop({ type: SchemaTypes.Mixed, required: true })
  state: Record<string, unknown>;

  @Prop({ type: SchemaTypes.Mixed })
  options?: Record<string, unknown>;

  /** Replay v2: public snapshot of the state the game started from. */
  @Prop({ type: SchemaTypes.Mixed })
  replayStart?: Record<string, unknown> | null;

  /**
   * Replay v2: one public snapshot per executed action (never sent to
   * clients). An array path so each push is written as an atomic `$push`;
   * no default, so sessions created before recording stay without it.
   */
  @Prop({ type: [SchemaTypes.Mixed], default: undefined })
  replayFrames?: Record<string, unknown>[];

  /** Set once post-match processing (XP, stats, rewards) has been claimed. */
  @Prop({ type: Date })
  postMatchProcessedAt?: Date;

  /** Set when the admin XP backfill (not the live path) credited this session. */
  @Prop({ type: Date })
  postMatchBackfilledAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const GameSessionSchema = SchemaFactory.createForClass(GameSession);

GameSessionSchema.index({ status: 1, gameId: 1 });
GameSessionSchema.index({ status: 1, updatedAt: -1 });
// Auto-delete completed sessions after 90 days
GameSessionSchema.index(
  { updatedAt: 1 },
  {
    expireAfterSeconds: 90 * 24 * 60 * 60,
    partialFilterExpression: { status: 'completed' },
  },
);
