import { Injectable, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { createHash, createHmac, randomBytes } from 'crypto';
import { Model, Types } from 'mongoose';
import { User, type UserDocument } from '../../auth/schemas/user.schema';
import { MailerService } from '../../support/lib/mailer.service';
import {
  PurchaseReceipt,
  type PurchaseReceiptDocument,
  type ReceiptConsent,
  type ReceiptCurrency,
  type ReceiptKind,
  type ReceiptLine,
} from './schemas/purchase-receipt.schema';
import {
  CheckoutConsent,
  type CheckoutConsentDocument,
} from './schemas/checkout-consent.schema';
import {
  ArcRiskAcknowledgement,
  type ArcRiskAcknowledgementDocument,
} from './schemas/arc-risk-acknowledgement.schema';
import { readSellerIdentity } from './seller-identity';
import { LegalService } from '../../legal/legal.service';
import { formatReceiptEmail } from './receipt-email';
import type { ReceiptPage, ReceiptView } from './receipt.types';
import { explorerTxUrl } from './explorer-url';

export const DEFAULT_RECEIPT_RETENTION_YEARS = 10;

export interface IssueReceiptInput {
  userId: string;
  kind: ReceiptKind;
  reference: string;
  lines: ReceiptLine[];
  amount: number;
  currency: ReceiptCurrency;
  amountUsdCents?: number;
  taxIncluded?: boolean;
  consent?: ReceiptConsent;
}

interface ReceiptLean {
  _id: Types.ObjectId;
  receiptNumber: string;
  kind: ReceiptKind;
  reference: string;
  lines: ReceiptLine[];
  amount: number;
  currency: ReceiptCurrency;
  amountUsdCents?: number;
  taxIncluded: boolean;
  consent?: ReceiptConsent;
  termsAcceptedVersion?: string;
  termsAcceptedAt?: Date;
  seller: Record<string, string>;
  issuedAt: Date;
}

/**
 * Proof-of-purchase records. Public API for other modules:
 * - `issue()` from purchase flows (idempotent per provider reference)
 * - `pseudonymiseUser()` from account deletion (DATA-RIGHTS): receipts are
 *   kept for the legal retention period, never deleted with the account
 * - `purgeExpired()` from the retention cron
 */
@Injectable()
export class ReceiptsService {
  private readonly logger = new Logger(ReceiptsService.name);

  constructor(
    @InjectModel(PurchaseReceipt.name)
    private readonly receiptModel: Model<PurchaseReceiptDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(CheckoutConsent.name)
    private readonly consentModel: Model<CheckoutConsentDocument>,
    @InjectModel(ArcRiskAcknowledgement.name)
    private readonly ackModel: Model<ArcRiskAcknowledgementDocument>,
    private readonly config: ConfigService,
    @Optional() private readonly mailer?: MailerService,
    @Optional() private readonly legal?: LegalService,
  ) {}

  /** Retention in years from `RECEIPT_RETENTION_YEARS` (owner decision). */
  retentionYears(): number {
    const raw = Number(this.config.get<string>('RECEIPT_RETENTION_YEARS'));
    return Number.isFinite(raw) && raw >= 1
      ? Math.floor(raw)
      : DEFAULT_RECEIPT_RETENTION_YEARS;
  }

  /**
   * Records a completed purchase and emails the receipt when the buyer has
   * an email and SMTP is configured. Safe to call twice for the same
   * reference: the existing receipt is returned and no second email is sent.
   * Never throws into the purchase flow: the goods were already delivered.
   */
  async issue(input: IssueReceiptInput): Promise<ReceiptView | null> {
    try {
      const existing = await this.receiptModel
        .findOne({ reference: { $eq: input.reference } })
        .lean<ReceiptLean | null>();
      if (existing) return this.toView(existing);

      const user = await this.userModel
        .findById(new Types.ObjectId(input.userId))
        .select('email')
        .lean<{ email?: string } | null>();
      const terms = await this.termsSnapshot(input.userId);
      const issuedAt = new Date();
      const retainUntil = new Date(issuedAt);
      retainUntil.setUTCFullYear(
        retainUntil.getUTCFullYear() + this.retentionYears(),
      );

      const created = await this.receiptModel.create({
        userId: new Types.ObjectId(input.userId),
        receiptNumber: receiptNumber(issuedAt),
        kind: input.kind,
        reference: input.reference,
        lines: input.lines,
        amount: input.amount,
        currency: input.currency,
        amountUsdCents: input.amountUsdCents,
        taxIncluded: input.taxIncluded ?? true,
        consent: input.consent ?? {},
        termsAcceptedVersion: terms.version,
        termsAcceptedAt: terms.acceptedAt,
        seller: readSellerIdentity(this.config),
        buyerEmail: user?.email || undefined,
        issuedAt,
        retainUntil,
      });
      const view = this.toView(created.toObject<ReceiptLean>());
      if (user?.email) await this.email(created._id, user.email, view);
      return view;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'unknown';
      this.logger.error(
        `Receipt issue failed for ${input.reference}: ${message}`,
      );
      return null;
    }
  }

  /** Marks the receipt of `reference` as refunded, reversed or disputed. */
  async markRefund(
    reference: string,
    refundStatus: 'refunded' | 'reversed' | 'disputed',
  ): Promise<void> {
    await this.receiptModel.updateOne(
      { reference: { $eq: reference } },
      { $set: { refundStatus, refundedAt: new Date() } },
    );
  }

  async listForUser(userId: string, limit = 50): Promise<ReceiptView[]> {
    const rows = await this.receiptModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ issuedAt: -1 })
      .limit(Math.min(Math.max(limit, 1), 200))
      .lean<ReceiptLean[]>();
    return rows.map((row) => this.toView(row));
  }

  /** One page of the buyer's own receipts, newest first. */
  async listPageForUser(
    userId: string,
    page = 1,
    pageSize = 10,
  ): Promise<ReceiptPage> {
    const size = Math.min(Math.max(Math.floor(pageSize), 1), 50);
    const current = Math.max(Math.floor(page), 1);
    const owner = { userId: new Types.ObjectId(userId) };
    const [rows, total] = await Promise.all([
      this.receiptModel
        .find(owner)
        .sort({ issuedAt: -1 })
        .skip((current - 1) * size)
        .limit(size)
        .lean<ReceiptLean[]>(),
      this.receiptModel.countDocuments(owner),
    ]);
    return {
      items: rows.map((row) => this.toView(row)),
      total,
      page: current,
      pageSize: size,
    };
  }

  /**
   * A single receipt by its human-facing number, only if it belongs to
   * `userId`. Someone else's (or a missing) receipt is the same `null`, so
   * callers answer 404 and never reveal that a number exists.
   */
  async findForUser(
    userId: string,
    receiptNumber: string,
  ): Promise<ReceiptView | null> {
    if (!Types.ObjectId.isValid(userId)) return null;
    const row = await this.receiptModel
      .findOne({
        userId: new Types.ObjectId(userId),
        receiptNumber: { $eq: receiptNumber },
      })
      .lean<ReceiptLean | null>();
    return row ? this.toView(row) : null;
  }

  /**
   * Account deletion hook: detaches receipts, checkout consents and ARC risk
   * acknowledgements from the user (userId and email removed, a keyed
   * pseudonym kept) while amounts, dates, references and the consent record
   * stay for the retention period. `pseudonymised` counts receipts.
   */
  async pseudonymiseUser(userId: string): Promise<{ pseudonymised: number }> {
    if (!Types.ObjectId.isValid(userId)) return { pseudonymised: 0 };
    const owner = { userId: new Types.ObjectId(userId) };
    const detach = { userId: null, userPseudonym: this.pseudonym(userId) };
    const result = await this.receiptModel.updateMany(owner, {
      $set: { ...detach, pseudonymisedAt: new Date() },
      $unset: { buyerEmail: '' },
    });
    await this.consentModel.updateMany(owner, { $set: detach });
    await this.ackModel.updateMany(owner, { $set: detach });
    return { pseudonymised: result.modifiedCount };
  }

  /** Deletes receipts whose retention period has ended. */
  async purgeExpired(now = new Date()): Promise<{ deleted: number }> {
    const expired = { retainUntil: { $lt: now } };
    const result = await this.receiptModel.deleteMany(expired);
    await this.consentModel.deleteMany(expired);
    await this.ackModel.deleteMany(expired);
    return { deleted: result.deletedCount };
  }

  /** Accepted Terms version at purchase time; never blocks the receipt. */
  private async termsSnapshot(
    userId: string,
  ): Promise<{ version?: string; acceptedAt?: Date }> {
    try {
      const acceptance = await this.legal?.getTermsAcceptance(userId);
      if (!acceptance?.version) return {};
      return {
        version: acceptance.version,
        acceptedAt: acceptance.acceptedAt
          ? new Date(acceptance.acceptedAt)
          : undefined,
      };
    } catch {
      return {};
    }
  }

  private pseudonym(userId: string): string {
    const secret = this.config.get<string>('RECEIPT_PSEUDONYM_SECRET');
    return secret
      ? createHmac('sha256', secret).update(userId).digest('hex')
      : createHash('sha256').update(`receipt:${userId}`).digest('hex');
  }

  private async email(
    id: Types.ObjectId,
    to: string,
    view: ReceiptView,
  ): Promise<void> {
    if (!this.mailer) return;
    const { subject, text } = formatReceiptEmail(view);
    const result = await this.mailer.sendTo({ to, subject, text });
    if (result.status === 'sent') {
      await this.receiptModel.updateOne(
        { _id: id },
        { $set: { emailedAt: new Date() } },
      );
    } else if (result.status === 'failed') {
      this.logger.warn(`Receipt email failed for ${view.receiptNumber}`);
    }
  }

  private toView(row: ReceiptLean): ReceiptView {
    const isArc = row.currency === 'ARC';
    return {
      id: row._id.toString(),
      receiptNumber: row.receiptNumber,
      kind: row.kind,
      reference: row.reference,
      lines: row.lines.map((l) => ({
        description: l.description,
        quantity: l.quantity,
      })),
      amount: row.amount,
      currency: row.currency,
      amountUsdCents: row.amountUsdCents ?? null,
      taxIncluded: row.taxIncluded,
      withdrawalWaiverAcceptedAt:
        row.consent?.withdrawalWaiverAcceptedAt?.toISOString() ?? null,
      virtualCurrencyNoticeAcceptedAt:
        row.consent?.virtualCurrencyNoticeAcceptedAt?.toISOString() ?? null,
      termsAcceptedVersion: row.termsAcceptedVersion ?? null,
      termsAcceptedAt: row.termsAcceptedAt?.toISOString() ?? null,
      seller: row.seller,
      issuedAt: row.issuedAt.toISOString(),
      paymentMethod: row.currency === 'ARC' ? 'arc' : 'paypal',
      status: 'paid',
      transactionSignature: isArc ? row.reference : null,
      explorerUrl: isArc ? explorerTxUrl(this.config, row.reference) : null,
    };
  }
}

function receiptNumber(issuedAt: Date): string {
  const day = issuedAt.toISOString().slice(0, 10).replace(/-/g, '');
  return `R-${day}-${randomBytes(4).toString('hex').toUpperCase()}`;
}
