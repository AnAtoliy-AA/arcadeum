import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  CheckoutConsent,
  type CheckoutConsentDocument,
  type ConsentChannel,
  type ConsentSubject,
} from '../schemas/checkout-consent.schema';
import {
  ArcRiskAcknowledgement,
  type ArcRiskAcknowledgementDocument,
} from '../schemas/arc-risk-acknowledgement.schema';
import type { ReceiptConsent } from '../schemas/purchase-receipt.schema';
import { ReceiptsService } from '../receipts.service';
import {
  ARC_CONSENT_MATCH_WINDOW_MS,
  ARC_RISK_VERSION,
  CHECKOUT_TERMS_VERSION,
} from './checkout-consent.constants';

export interface RecordConsentInput {
  userId: string;
  channel: ConsentChannel;
  reference: string;
  subjectKind: ConsentSubject;
  subjectId: string;
}

interface ConsentLean {
  immediateDeliveryAcceptedAt: Date;
  virtualCurrencyNoticeAcceptedAt: Date;
  termsVersion: string;
}

export interface ArcRiskAckStatus {
  acknowledged: boolean;
  version: string;
  acknowledgedAt: string | null;
}

/**
 * Stores the consents behind each purchase and the one-time ARC risk
 * acknowledgement. Consents are recorded when the checkout starts (PayPal
 * order / Solana Pay session) and copied into the receipt on completion.
 */
@Injectable()
export class CheckoutConsentService {
  constructor(
    @InjectModel(CheckoutConsent.name)
    private readonly consentModel: Model<CheckoutConsentDocument>,
    @InjectModel(ArcRiskAcknowledgement.name)
    private readonly ackModel: Model<ArcRiskAcknowledgementDocument>,
    private readonly receipts: ReceiptsService,
  ) {}

  async record(input: RecordConsentInput): Promise<ReceiptConsent> {
    const now = new Date();
    await this.consentModel.updateOne(
      { reference: { $eq: input.reference } },
      {
        $setOnInsert: {
          userId: new Types.ObjectId(input.userId),
          channel: input.channel,
          reference: input.reference,
          subjectKind: input.subjectKind,
          subjectId: input.subjectId,
          immediateDeliveryAcceptedAt: now,
          virtualCurrencyNoticeAcceptedAt: now,
          termsVersion: CHECKOUT_TERMS_VERSION,
          retainUntil: this.retainUntil(now),
        },
      },
      { upsert: true },
    );
    return {
      withdrawalWaiverAcceptedAt: now,
      virtualCurrencyNoticeAcceptedAt: now,
      termsVersion: CHECKOUT_TERMS_VERSION,
    };
  }

  /** Consent recorded for a PayPal order (reference = order id). */
  async forReference(reference: string): Promise<ReceiptConsent | undefined> {
    const row = await this.consentModel
      .findOne({ reference: { $eq: reference } })
      .lean<ConsentLean | null>();
    return row ? toReceiptConsent(row) : undefined;
  }

  /**
   * Latest ARC checkout consent of this user for this item. Solana Pay
   * delivery only knows the on-chain signature, so the consent given when
   * the payment request was created is matched by user + item + time.
   */
  async latestArcConsent(
    userId: string,
    subjectKind: ConsentSubject,
    subjectId: string,
  ): Promise<ReceiptConsent | undefined> {
    const row = await this.consentModel
      .findOne({
        userId: new Types.ObjectId(userId),
        channel: 'arc',
        subjectKind,
        subjectId: { $eq: subjectId },
        createdAt: { $gte: new Date(Date.now() - ARC_CONSENT_MATCH_WINDOW_MS) },
      })
      .sort({ createdAt: -1 })
      .lean<ConsentLean | null>();
    return row ? toReceiptConsent(row) : undefined;
  }

  async arcRiskStatus(userId: string): Promise<ArcRiskAckStatus> {
    const row = await this.ackModel
      .findOne({
        userId: new Types.ObjectId(userId),
        version: ARC_RISK_VERSION,
      })
      .lean<{ acknowledgedAt: Date } | null>();
    return {
      acknowledged: row !== null,
      version: ARC_RISK_VERSION,
      acknowledgedAt: row ? row.acknowledgedAt.toISOString() : null,
    };
  }

  async acknowledgeArcRisk(userId: string): Promise<ArcRiskAckStatus> {
    const now = new Date();
    await this.ackModel.updateOne(
      { userId: new Types.ObjectId(userId), version: ARC_RISK_VERSION },
      {
        $setOnInsert: {
          acknowledgedAt: now,
          adultConfirmed: true,
          retainUntil: this.retainUntil(now),
        },
      },
      { upsert: true },
    );
    return this.arcRiskStatus(userId);
  }

  /** Throws 403 `ARC_RISK_ACK_REQUIRED` until the current notice is acknowledged. */
  async assertArcRiskAcknowledged(userId: string): Promise<void> {
    const { acknowledged } = await this.arcRiskStatus(userId);
    if (!acknowledged) {
      throw new ForbiddenException({
        code: 'ARC_RISK_ACK_REQUIRED',
        message: 'arc.riskAckRequired',
      });
    }
  }

  private retainUntil(from: Date): Date {
    const until = new Date(from);
    until.setUTCFullYear(
      until.getUTCFullYear() + this.receipts.retentionYears(),
    );
    return until;
  }
}

function toReceiptConsent(row: ConsentLean): ReceiptConsent {
  return {
    withdrawalWaiverAcceptedAt: row.immediateDeliveryAcceptedAt,
    virtualCurrencyNoticeAcceptedAt: row.virtualCurrencyNoticeAcceptedAt,
    termsVersion: row.termsVersion,
  };
}
