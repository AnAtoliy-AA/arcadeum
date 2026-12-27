import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const RECEIPT_KINDS = [
  'gems_paypal',
  'gems_arc',
  'shop_arc',
  'donation',
  'subscription',
] as const;
export type ReceiptKind = (typeof RECEIPT_KINDS)[number];

export const RECEIPT_CURRENCIES = ['USD', 'ARC'] as const;
export type ReceiptCurrency = (typeof RECEIPT_CURRENCIES)[number];

@Schema({ _id: false })
export class ReceiptLine {
  @Prop({ type: String, required: true, maxlength: 200 })
  description!: string;

  @Prop({ type: Number, required: true, min: 1 })
  quantity!: number;
}
const ReceiptLineSchema = SchemaFactory.createForClass(ReceiptLine);

@Schema({ _id: false })
export class ReceiptConsent {
  /** Buyer ticked the immediate-delivery / withdrawal-waiver box. */
  @Prop({ type: Date })
  withdrawalWaiverAcceptedAt?: Date;

  /** Buyer acknowledged the virtual-currency notice. */
  @Prop({ type: Date })
  virtualCurrencyNoticeAcceptedAt?: Date;

  /** Version of the checkout wording the buyer saw. */
  @Prop({ type: String, maxlength: 32 })
  termsVersion?: string;
}
const ReceiptConsentSchema = SchemaFactory.createForClass(ReceiptConsent);

/**
 * Proof-of-purchase record kept for the legally required period (tax and
 * consumer law), INCLUDING after the buyer deletes their account: account
 * deletion pseudonymises the row (see ReceiptsService.pseudonymiseUser)
 * instead of deleting it. Rows are purged once `retainUntil` passes.
 */
@Schema({ collection: 'purchase_receipts', timestamps: true })
export class PurchaseReceipt {
  /** Null once the buyer's account was deleted (pseudonymised). */
  @Prop({ type: Types.ObjectId, ref: 'User', default: null, index: true })
  userId!: Types.ObjectId | null;

  /** Stable pseudonym kept after deletion so audits can group rows. */
  @Prop({ type: String, maxlength: 64 })
  userPseudonym?: string;

  @Prop({ type: Date, default: null })
  pseudonymisedAt!: Date | null;

  /** Human-facing receipt number (e.g. `R-20261129-AB12CD34`). */
  @Prop({ type: String, required: true, unique: true })
  receiptNumber!: string;

  @Prop({ type: String, required: true, enum: RECEIPT_KINDS })
  kind!: ReceiptKind;

  /** Provider reference: PayPal order id or Solana signature. Idempotency key. */
  @Prop({ type: String, required: true, unique: true, maxlength: 128 })
  reference!: string;

  @Prop({ type: [ReceiptLineSchema], default: [] })
  lines!: ReceiptLine[];

  /** Amount charged: US cents for USD, whole tokens for ARC. */
  @Prop({ type: Number, required: true, min: 0 })
  amount!: number;

  @Prop({ type: String, required: true, enum: RECEIPT_CURRENCIES })
  currency!: ReceiptCurrency;

  /** USD-cent equivalent at purchase time (ARC payments). */
  @Prop({ type: Number, min: 0 })
  amountUsdCents?: number;

  /** Whether the displayed price included applicable taxes. */
  @Prop({ type: Boolean, default: true })
  taxIncluded!: boolean;

  @Prop({ type: ReceiptConsentSchema, default: () => ({}) })
  consent!: ReceiptConsent;

  /**
   * Terms of Service version the buyer had accepted at purchase time.
   * Copied here because terms_acceptances is deleted with the account,
   * while receipts are kept for the legal retention period.
   */
  @Prop({ type: String, maxlength: 64 })
  termsAcceptedVersion?: string;

  @Prop({ type: Date })
  termsAcceptedAt?: Date;

  /** Snapshot of the seller identity printed on the receipt. */
  @Prop({ type: Object, default: () => ({}) })
  seller!: Record<string, string>;

  /** Buyer contact; removed on pseudonymisation. */
  @Prop({ type: String, maxlength: 320 })
  buyerEmail?: string;

  @Prop({ type: Date, required: true })
  issuedAt!: Date;

  @Prop({ type: Date, required: true, index: true })
  retainUntil!: Date;

  @Prop({ type: Date, default: null })
  emailedAt!: Date | null;

  /** Set when the provider refunded or reversed the payment. */
  @Prop({ type: Date, default: null })
  refundedAt?: Date | null;

  /** `refunded`, `reversed` or `disputed`; null for a normal receipt. */
  @Prop({ type: String, default: null, maxlength: 16 })
  refundStatus?: string | null;
}

export type PurchaseReceiptDocument = HydratedDocument<PurchaseReceipt>;
export const PurchaseReceiptSchema =
  SchemaFactory.createForClass(PurchaseReceipt);
PurchaseReceiptSchema.index({ userId: 1, issuedAt: -1 });
