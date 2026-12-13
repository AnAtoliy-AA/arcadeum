import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import {
  CHAT_FILTER_MODES,
  type ChatFilterMode,
} from '../moderation.constants';

/** Singleton (key = "global") admin-editable moderation settings. */
@Schema({ timestamps: true, collection: 'moderation_settings' })
export class ModerationSettings {
  @Prop({ type: String, required: true, unique: true })
  key!: string;

  /** null = fall back to env CHAT_FILTER_MODE, then the built-in default. */
  @Prop({ type: String, enum: [...CHAT_FILTER_MODES, null], default: null })
  chatFilterMode!: ChatFilterMode | null;

  /** Extra words on top of the built-in list. */
  @Prop({ type: [String], default: [] })
  blockedWords!: string[];

  /** Words to exempt from the built-in list (false-positive escape hatch). */
  @Prop({ type: [String], default: [] })
  allowedWords!: string[];

  @Prop({ type: Number, default: null })
  maxReportsPerDay!: number | null;

  @Prop({ type: String, default: null })
  updatedBy!: string | null;
}

export type ModerationSettingsDocument = HydratedDocument<ModerationSettings>;
export const ModerationSettingsSchema =
  SchemaFactory.createForClass(ModerationSettings);
