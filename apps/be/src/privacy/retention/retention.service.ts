import { Injectable, Logger } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, Types, mongo } from 'mongoose';
import { EconomySettingsService } from '../../economy/economy-settings.service';
import type { EconomyKey } from '../../economy/economy-keys';
import { User, UserSchema } from '../../auth/schemas/user.schema';
import {
  RefreshToken,
  RefreshTokenSchema,
} from '../../auth/schemas/refresh-token.schema';
import {
  EngagementEvent,
  EngagementEventSchema,
} from '../../engagement/schemas/engagement-event.schema';
import {
  SupportContact,
  SupportContactSchema,
} from '../../support/schemas/support-contact.schema';
import {
  WalletTransaction,
  WalletTransactionSchema,
} from '../../wallet/schemas/wallet-transaction.schema';
import {
  GemPurchase,
  GemPurchaseSchema,
} from '../../gems/schemas/gem-purchase.schema';
import {
  PaymentNote,
  PaymentNoteSchema,
} from '../../payments/schemas/payment-note.schema';
import {
  PlayerStats,
  PlayerStatsSchema,
} from '../../games/schemas/player-stats.schema';
import {
  SoloScore,
  SoloScoreSchema,
} from '../../games/schemas/solo-score.schema';
import {
  SoloRating,
  SoloRatingSchema,
} from '../../games/schemas/solo-rating.schema';
import {
  PlayerStatRecord,
  PlayerStatRecordSchema,
} from '../../games/schemas/player-stat-record.schema';
import {
  GameHistoryHidden,
  GameHistoryHiddenSchema,
} from '../../games/schemas/game-history-hidden.schema';
import {
  ActivityFeedItem,
  ActivityFeedItemSchema,
} from '../../games/activity-feed/activity-feed.schema';
import {
  LeaderboardEntry,
  LeaderboardEntrySchema,
} from '../../leaderboards/schemas/leaderboard-entry.schema';
import { RankingEntry, RankingEntrySchema } from '../../ranking/ranking.schema';
import {
  ChessPuzzleUser,
  ChessPuzzleUserSchema,
} from '../../games/chess/puzzles/chess-puzzle-user.schema';
import {
  ChessPuzzleRush,
  ChessPuzzleRushSchema,
} from '../../games/chess/puzzles/chess-puzzle-rush.schema';
import {
  ChessProfile,
  ChessProfileSchema,
} from '../../games/chess/profiles/chess-profile.schema';
import type { ModelRef } from '../erasure/erasure-plan';
import { AccountDeletionService } from '../account-deletion.service';

const DAY_MS = 24 * 60 * 60 * 1000;
/** Guest identities are `anon_<uuid>` (browser) or `guest_<socket id>`. */
export const GUEST_ID_PATTERN = /^(anon_|guest_)/;
const INACTIVE_BATCH = 100;

/** Collections where guests (anonymous players) leave records. */
const GUEST_COLLECTIONS: readonly ModelRef[] = [
  { name: PlayerStats.name, schema: PlayerStatsSchema },
  { name: SoloScore.name, schema: SoloScoreSchema },
  { name: SoloRating.name, schema: SoloRatingSchema },
  { name: PlayerStatRecord.name, schema: PlayerStatRecordSchema },
  { name: GameHistoryHidden.name, schema: GameHistoryHiddenSchema },
  { name: ActivityFeedItem.name, schema: ActivityFeedItemSchema },
  { name: EngagementEvent.name, schema: EngagementEventSchema },
  { name: LeaderboardEntry.name, schema: LeaderboardEntrySchema },
  { name: RankingEntry.name, schema: RankingEntrySchema },
  { name: ChessPuzzleUser.name, schema: ChessPuzzleUserSchema },
  { name: ChessPuzzleRush.name, schema: ChessPuzzleRushSchema },
  { name: ChessProfile.name, schema: ChessProfileSchema },
];

const PAYMENT_COLLECTIONS: readonly ModelRef[] = [
  { name: WalletTransaction.name, schema: WalletTransactionSchema },
  { name: GemPurchase.name, schema: GemPurchaseSchema },
  { name: PaymentNote.name, schema: PaymentNoteSchema },
];

export type RetentionReport = Record<string, number>;

/**
 * Scheduled data minimisation (GDPR Art. 5(1)(e) storage limitation). Every
 * period is configurable in the admin economy settings; 0 disables a rule.
 */
@Injectable()
export class RetentionService {
  private readonly logger = new Logger(RetentionService.name);

  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly economy: EconomySettingsService,
    private readonly deletion: AccountDeletionService,
  ) {}

  async run(now: Date = new Date()): Promise<RetentionReport> {
    const report: RetentionReport = {};
    const rules: Array<[string, () => Promise<number>]> = [
      ['guestData', () => this.purgeGuestData(now)],
      ['expiredRefreshTokens', () => this.purgeExpiredRefreshTokens(now)],
      ['engagementEvents', () => this.purgeEngagementEvents(now)],
      ['supportContacts', () => this.purgeSupportContacts(now)],
      ['deletedUserPayments', () => this.purgeDeletedUserPayments(now)],
      ['inactiveAccountsScheduled', () => this.scheduleInactiveAccounts(now)],
    ];
    for (const [name, rule] of rules) {
      try {
        report[name] = await rule();
      } catch (err) {
        report[name] = -1;
        this.logger.error(
          `Retention rule ${name} failed: ${(err as Error).message}`,
        );
      }
    }
    return report;
  }

  /** Guest records whose last activity is older than the cutoff. */
  async purgeGuestData(now: Date): Promise<number> {
    const cutoff = await this.cutoff('retention_guest_data_days', now);
    if (!cutoff) return 0;
    const cutoffId = Types.ObjectId.createFromTime(
      Math.floor(cutoff.getTime() / 1000),
    );
    let total = 0;
    for (const ref of GUEST_COLLECTIONS) {
      const res = await this.collection(ref).deleteMany({
        userId: { $regex: GUEST_ID_PATTERN },
        $or: [
          { updatedAt: { $lt: cutoff } },
          // Schemas without timestamps: fall back to the creation time.
          { updatedAt: { $exists: false }, _id: { $lt: cutoffId } },
        ],
      });
      total += res.deletedCount;
    }
    return total;
  }

  /** Expired sessions linger forever unless revoked; drop them after a grace. */
  async purgeExpiredRefreshTokens(now: Date): Promise<number> {
    const cutoff = await this.cutoff('retention_refresh_token_grace_days', now);
    if (!cutoff) return 0;
    const res = await this.collection({
      name: RefreshToken.name,
      schema: RefreshTokenSchema,
    }).deleteMany({ expiresAt: { $lt: cutoff } });
    return res.deletedCount;
  }

  async purgeEngagementEvents(now: Date): Promise<number> {
    const cutoff = await this.cutoff('retention_engagement_event_days', now);
    if (!cutoff) return 0;
    const res = await this.collection({
      name: EngagementEvent.name,
      schema: EngagementEventSchema,
    }).deleteMany({ createdAt: { $lt: cutoff } });
    return res.deletedCount;
  }

  /** Contact form messages hold names, emails and IPs. */
  async purgeSupportContacts(now: Date): Promise<number> {
    const cutoff = await this.cutoff('retention_support_contact_days', now);
    if (!cutoff) return 0;
    const res = await this.collection({
      name: SupportContact.name,
      schema: SupportContactSchema,
    }).deleteMany({ createdAt: { $lt: cutoff } });
    return res.deletedCount;
  }

  /**
   * Payment records of deleted accounts are kept for the tax period only
   * (owner decision; default 10 years), then removed.
   */
  async purgeDeletedUserPayments(now: Date): Promise<number> {
    const cutoff = await this.cutoff('retention_payment_records_days', now);
    if (!cutoff) return 0;
    const deleted = await this.collection({
      name: User.name,
      schema: UserSchema,
    })
      .find(
        { deletedAt: { $ne: null, $lt: cutoff } },
        { projection: { _id: 1 } },
      )
      .limit(1000)
      .toArray();
    if (deleted.length === 0) return 0;
    const ids = deleted.flatMap((d) => [d._id, String(d._id)]);
    let total = 0;
    for (const ref of PAYMENT_COLLECTIONS) {
      const res = await this.collection(ref).deleteMany({
        userId: { $in: ids },
        createdAt: { $lt: cutoff },
      });
      total += res.deletedCount;
    }
    return total;
  }

  /**
   * Inactive accounts (no sign-in and no profile change since the cutoff)
   * get a normal deletion request, with its grace period and email notice.
   * Disabled by default (owner decision).
   */
  async scheduleInactiveAccounts(now: Date): Promise<number> {
    const cutoff = await this.cutoff('retention_inactive_account_days', now);
    if (!cutoff) return 0;
    const recent = await this.collection({
      name: RefreshToken.name,
      schema: RefreshTokenSchema,
    }).distinct('userId', { createdAt: { $gte: cutoff } });
    const candidates = await this.collection({
      name: User.name,
      schema: UserSchema,
    })
      .find(
        {
          deletedAt: null,
          role: { $ne: 'admin' },
          updatedAt: { $lt: cutoff },
          _id: { $nin: recent },
        },
        { projection: { _id: 1 } },
      )
      .limit(INACTIVE_BATCH)
      .toArray();
    let scheduled = 0;
    for (const user of candidates) {
      if (await this.deletion.scheduleForRetention(String(user._id))) {
        scheduled++;
      }
    }
    return scheduled;
  }

  private async cutoff(key: EconomyKey, now: Date): Promise<Date | null> {
    const days = await this.economy.getNumber(key);
    if (!Number.isFinite(days) || days <= 0) return null;
    return new Date(now.getTime() - days * DAY_MS);
  }

  private collection(ref: ModelRef): mongo.Collection {
    const model =
      this.connection.models[ref.name] ??
      this.connection.model(ref.name, ref.schema);
    return model.collection;
  }
}
