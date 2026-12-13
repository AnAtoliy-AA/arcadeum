import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export const MARKETING_CHANNELS = ['email', 'push'] as const;
export type MarketingChannel = (typeof MARKETING_CHANNELS)[number];

export const MARKETING_CONSENT_SOURCES = [
  'settings',
  'unsubscribe_link',
  'one_click',
] as const;
export type MarketingConsentSource = (typeof MARKETING_CONSENT_SOURCES)[number];

/** One consent change, kept as proof of consent (GDPR Art. 7(1)). */
@Schema({ _id: false })
export class MarketingConsentEvent {
  @Prop({ type: String, enum: MARKETING_CHANNELS, required: true })
  channel!: MarketingChannel;

  @Prop({ type: Boolean, required: true })
  granted!: boolean;

  @Prop({ type: Date, required: true })
  at!: Date;

  @Prop({ type: String, enum: MARKETING_CONSENT_SOURCES, required: true })
  source!: MarketingConsentSource;
}
const MarketingConsentEventSchema = SchemaFactory.createForClass(
  MarketingConsentEvent,
);

/**
 * Marketing communication preferences. Both channels are OFF by default
 * (opt-in). Transactional messages (security, account, purchases) are not
 * governed by these flags.
 */
@Schema({ timestamps: true, collection: 'marketing_preferences' })
export class MarketingPreference {
  @Prop({ type: Types.ObjectId, required: true, unique: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  emailMarketing!: boolean;

  @Prop({ type: Date, default: null })
  emailMarketingUpdatedAt?: Date | null;

  @Prop({ type: Boolean, default: false })
  pushPromotions!: boolean;

  @Prop({ type: Date, default: null })
  pushPromotionsUpdatedAt?: Date | null;

  /** Capped history of consent changes (latest 50). */
  @Prop({ type: [MarketingConsentEventSchema], default: [] })
  history!: MarketingConsentEvent[];
}

export type MarketingPreferenceDocument = MarketingPreference & Document;
export const MarketingPreferenceSchema =
  SchemaFactory.createForClass(MarketingPreference);
