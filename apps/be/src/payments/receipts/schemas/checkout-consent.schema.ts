import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const CONSENT_CHANNELS = ['paypal_gems', 'arc'] as const;
export type ConsentChannel = (typeof CONSENT_CHANNELS)[number];

export const CONSENT_SUBJECTS = ['gems', 'shop'] as const;
export type ConsentSubject = (typeof CONSENT_SUBJECTS)[number];

/**
 * Record of the consents a buyer gave when starting a checkout (withdrawal
 * waiver + virtual-currency notice). Kept with the purchase records for the
 * legal retention period and pseudonymised, not deleted, with the account.
 */
@Schema({ collection: 'checkout_consents', timestamps: true })
export class CheckoutConsent {
  @Prop({ type: Types.ObjectId, ref: 'User', default: null, index: true })
  userId!: Types.ObjectId | null;

  @Prop({ type: String, maxlength: 64 })
  userPseudonym?: string;

  @Prop({ type: String, required: true, enum: CONSENT_CHANNELS })
  channel!: ConsentChannel;

  /** PayPal order id, or the Solana Pay session id. */
  @Prop({ type: String, required: true, unique: true, maxlength: 128 })
  reference!: string;

  @Prop({ type: String, required: true, enum: CONSENT_SUBJECTS })
  subjectKind!: ConsentSubject;

  /** Gem package id or shop item id. */
  @Prop({ type: String, required: true, maxlength: 128 })
  subjectId!: string;

  @Prop({ type: Date, required: true })
  immediateDeliveryAcceptedAt!: Date;

  @Prop({ type: Date, required: true })
  virtualCurrencyNoticeAcceptedAt!: Date;

  @Prop({ type: String, required: true, maxlength: 32 })
  termsVersion!: string;

  @Prop({ type: Date, required: true, index: true })
  retainUntil!: Date;
}

export type CheckoutConsentDocument = HydratedDocument<CheckoutConsent>;
export const CheckoutConsentSchema =
  SchemaFactory.createForClass(CheckoutConsent);
CheckoutConsentSchema.index({
  userId: 1,
  channel: 1,
  subjectId: 1,
  createdAt: -1,
});
