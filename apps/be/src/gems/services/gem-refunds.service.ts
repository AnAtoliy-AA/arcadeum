import { Injectable, Logger, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  GemPurchase,
  GemPurchaseDocument,
} from '../schemas/gem-purchase.schema';
import { User, UserDocument } from '../../auth/schemas/user.schema';
import { PaypalGateway } from '../../payments/lib/paypal.gateway';
import { WalletService } from '../../wallet/wallet.service';
import { ReceiptsService } from '../../payments/receipts/receipts.service';
import {
  parsePayPalRefundEvent,
  type PayPalWebhookEvent,
} from '../lib/paypal-refund-event';

export type RefundOutcome =
  | { handled: false; reason: string }
  | {
      handled: true;
      paypalOrderId: string;
      gemsReversed: number;
      gemsShortfall: number;
    };

/**
 * Applies PayPal refund, reversal and dispute webhooks to gem purchases:
 * takes back the gems that are still in the wallet, records what was already
 * spent, flags the account, and marks the purchase and its receipt. Safe to
 * replay: every event id is applied once.
 */
@Injectable()
export class GemRefundsService {
  private readonly logger = new Logger(GemRefundsService.name);

  constructor(
    @InjectModel(GemPurchase.name)
    private readonly purchaseModel: Model<GemPurchaseDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly paypal: PaypalGateway,
    private readonly wallet: WalletService,
    @Optional() private readonly receipts?: ReceiptsService,
  ) {}

  async handleEvent(event: PayPalWebhookEvent): Promise<RefundOutcome> {
    const parsed = parsePayPalRefundEvent(event);
    if (!parsed) return { handled: false, reason: 'ignored_event_type' };

    const orderId =
      parsed.orderId ??
      (parsed.captureId
        ? await this.paypal.getCaptureOrderId(parsed.captureId)
        : null);
    if (!orderId) return { handled: false, reason: 'order_not_resolved' };

    // $eq plus String() keeps a webhook-supplied id from acting as a query
    // operator (NoSQL injection).
    const purchase = await this.purchaseModel.findOne({
      paypalOrderId: { $eq: String(orderId) },
    });
    if (!purchase) return { handled: false, reason: 'not_a_gem_purchase' };
    if (purchase.webhookEventIds.includes(parsed.eventId)) {
      return { handled: false, reason: 'duplicate_event' };
    }
    if (!['completed', 'refunded', 'disputed'].includes(purchase.status)) {
      // Never credited, nothing to take back.
      return { handled: false, reason: 'purchase_not_completed' };
    }

    const affectedCents = this.affectedCents(
      purchase,
      parsed.kind,
      parsed.amountCents,
    );
    const targetGems = Math.ceil(
      (purchase.gems * affectedCents) / Math.max(1, purchase.amountUsd),
    );
    const owed = Math.max(0, targetGems - purchase.gemsReversed);
    const userId = purchase.userId.toString();
    const key = `gem-clawback-${parsed.eventId}`;

    let taken = 0;
    const prior = await this.wallet.findByIdempotencyKey(key);
    if (prior) {
      taken = Math.abs(prior.delta);
    } else if (owed > 0) {
      const { gems } = await this.wallet.getBalance(userId);
      taken = Math.min(owed, Math.max(0, gems));
      if (taken > 0) {
        await this.wallet.debit(
          userId,
          'gems',
          taken,
          'gem_purchase_reversal',
          key,
          { paypalOrderId: orderId, event: parsed.eventType },
        );
      }
    }

    const gemsReversed = purchase.gemsReversed + taken;
    const gemsShortfall = Math.max(0, targetGems - gemsReversed);
    const now = new Date();
    const isDispute = parsed.kind === 'dispute';
    const update = await this.purchaseModel.updateOne(
      { _id: purchase._id, webhookEventIds: { $ne: parsed.eventId } },
      {
        $set: {
          status:
            isDispute && purchase.status !== 'refunded'
              ? 'disputed'
              : 'refunded',
          refundedUsdCents: affectedCents,
          gemsReversed,
          gemsShortfall,
          ...(isDispute ? { disputedAt: now } : { refundedAt: now }),
        },
        $addToSet: { webhookEventIds: parsed.eventId },
      },
    );
    if (update.matchedCount === 0) {
      return { handled: false, reason: 'duplicate_event' };
    }

    if (parsed.kind !== 'refund' || gemsShortfall > 0) {
      await this.flagUser(userId, parsed.eventType, orderId, gemsShortfall);
    }
    await this.receipts?.markRefund(
      orderId,
      isDispute
        ? 'disputed'
        : parsed.kind === 'reversal'
          ? 'reversed'
          : 'refunded',
    );
    this.logger.warn(
      `PayPal ${parsed.eventType} for order ${orderId}: took back ${taken} gems, ${gemsShortfall} already spent (user ${userId})`,
    );
    return {
      handled: true,
      paypalOrderId: orderId,
      gemsReversed,
      gemsShortfall,
    };
  }

  /** Cumulative USD cents refunded or disputed, never above the price. */
  private affectedCents(
    purchase: GemPurchaseDocument,
    kind: 'refund' | 'reversal' | 'dispute',
    amountCents: number | null,
  ): number {
    const price = purchase.amountUsd;
    const prev = purchase.refundedUsdCents ?? 0;
    if (amountCents === null || kind === 'reversal') return price;
    // Separate refunds add up; a dispute covers amounts already counted.
    return Math.min(
      price,
      kind === 'refund' ? prev + amountCents : Math.max(prev, amountCents),
    );
  }

  private async flagUser(
    userId: string,
    eventType: string,
    orderId: string,
    shortfall: number,
  ): Promise<void> {
    await this.userModel.updateOne(
      { _id: new Types.ObjectId(userId) },
      {
        $set: {
          paymentFlaggedAt: new Date(),
          paymentFlagReason:
            `${eventType} on ${orderId}` +
            (shortfall > 0 ? `, ${shortfall} gems already spent` : ''),
        },
      },
    );
  }
}
