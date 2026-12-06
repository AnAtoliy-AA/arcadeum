import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes, Types } from 'mongoose';

export interface ReplayPlayerActor {
  kind: 'user' | 'guest' | 'bot' | 'hidden';
  name: string | null;
  profileId: string | null;
  avatarId: string | null;
  frameId: string | null;
  role: string | null;
}

export interface ReplayPlayer {
  id: string;
  displayName: string;
  role?: string;
  /** Public view resolved at read time (never stored). */
  actor?: ReplayPlayerActor;
}

export interface ReplayAction {
  action: string;
  userId: string;
  payload?: unknown;
  timestamp: string;
}

export interface ReplayResult {
  winnerIds: string[];
  isDraw: boolean;
}

@Schema({ timestamps: true })
export class GameReplay extends Document {
  declare _id: Types.ObjectId;

  @Prop({ required: true, unique: true, index: true })
  replayId: string;

  @Prop({ required: true, index: true })
  roomId: string;

  @Prop({ required: true })
  sessionId: string;

  @Prop({ required: true, index: true })
  gameId: string;

  @Prop({ type: [String], required: true })
  playerIds: string[];

  @Prop({ type: SchemaTypes.Mixed, required: true })
  players: ReplayPlayer[];

  /**
   * Legacy (format 1): the FINAL state of the game minus logs (kept under
   * this historical name). Empty for format 2 replays, which use frames.
   */
  @Prop({ type: SchemaTypes.Mixed })
  initialState: Record<string, unknown>;

  /** 2 when the replay carries recorded per-move frames. */
  @Prop({ type: Number })
  format?: number;

  /** Format 2: public snapshot before the first move. */
  @Prop({ type: SchemaTypes.Mixed })
  start?: Record<string, unknown> | null;

  /** Format 2: one public snapshot per move. */
  @Prop({ type: SchemaTypes.Mixed })
  frames?: Record<string, unknown>[];

  @Prop({ type: SchemaTypes.Mixed, required: true })
  actions: ReplayAction[];

  @Prop({ type: SchemaTypes.Mixed })
  result?: ReplayResult;

  @Prop({ type: SchemaTypes.Mixed })
  gameOptions?: Record<string, unknown>;

  @Prop({ required: true })
  totalMoves: number;

  @Prop({ required: true })
  durationMs: number;

  createdAt: Date;
  updatedAt: Date;
}

export const GameReplaySchema = SchemaFactory.createForClass(GameReplay);

GameReplaySchema.index({ playerIds: 1, createdAt: -1 });
GameReplaySchema.index({ gameId: 1, createdAt: -1 });
GameReplaySchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 180 * 24 * 60 * 60 },
);
