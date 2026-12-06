import type { Schema } from 'mongoose';
import { UserAuth, UserAuthSchema } from '../../auth/schemas/user-auth.schema';
import {
  UserProfile,
  UserProfileSchema,
} from '../../auth/schemas/user-profile.schema';
import {
  UserWallet,
  UserWalletSchema,
} from '../../auth/schemas/user-wallet.schema';
import {
  RefreshToken,
  RefreshTokenSchema,
} from '../../auth/schemas/refresh-token.schema';
import {
  MagicLink,
  MagicLinkSchema,
} from '../../auth/schemas/magic-link.schema';
import {
  PasswordResetToken,
  PasswordResetTokenSchema,
} from '../../auth/schemas/password-reset-token.schema';
import {
  PushSubscription,
  PushSubscriptionSchema,
} from '../../notifications/schemas/push-subscription.schema';
import {
  NotificationPreference,
  NotificationPreferenceSchema,
} from '../../notifications/schemas/notification-preference.schema';
import {
  Notification,
  NotificationSchema,
} from '../../notifications/schemas/notification.schema';
import {
  Friendship,
  FriendshipSchema,
} from '../../friends/schemas/friendship.schema';
import { Message, MessageSchema } from '../../chat/schemas/message.schema';
import { Chat, ChatSchema } from '../../chat/schemas/chat.schema';
import {
  ArcadePetCollection,
  ArcadePetCollectionSchema,
} from '../../arcade-pet/schemas/arcade-pet-collection.schema';
import {
  ActivityFeedItem,
  ActivityFeedItemSchema,
} from '../../games/activity-feed/activity-feed.schema';
import {
  UserAchievement,
  UserAchievementSchema,
} from '../../achievements/schemas/user-achievement.schema';
import {
  UserDailyReward,
  UserDailyRewardSchema,
} from '../../daily-rewards/schemas/user-daily-reward.schema';
import {
  UserDailyChallenge,
  UserDailyChallengeSchema,
} from '../../daily-challenges/schemas/user-daily-challenge.schema';
import {
  UserInventoryItem,
  UserInventoryItemSchema,
} from '../../shop/schemas/user-inventory-item.schema';
import {
  BattlePassProgress,
  BattlePassProgressSchema,
} from '../../battle-pass/schemas/battle-pass-progress.schema';
import {
  SocialRewardClaim,
  SocialRewardClaimSchema,
} from '../../social-rewards/schemas/social-reward-claim.schema';
import {
  EngagementEvent,
  EngagementEventSchema,
} from '../../engagement/schemas/engagement-event.schema';
import {
  GameHistoryHidden,
  GameHistoryHiddenSchema,
} from '../../games/schemas/game-history-hidden.schema';
import {
  LeaderboardEntry,
  LeaderboardEntrySchema,
} from '../../leaderboards/schemas/leaderboard-entry.schema';
import { RankingEntry, RankingEntrySchema } from '../../ranking/ranking.schema';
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
  ChessProfile,
  ChessProfileSchema,
} from '../../games/chess/profiles/chess-profile.schema';
import {
  ChessUserCosmetic,
  ChessUserCosmeticSchema,
} from '../../games/chess/cosmetics/chess-user-cosmetic.schema';
import {
  ChessSubscriptionUser,
  ChessSubscriptionUserSchema,
} from '../../games/chess/subscription/chess-subscription-user.schema';
import {
  ChessBattlePassUser,
  ChessBattlePassUserSchema,
} from '../../games/chess/battlepass/chess-battlepass-user.schema';
import {
  ChessPuzzleRush,
  ChessPuzzleRushSchema,
} from '../../games/chess/puzzles/chess-puzzle-rush.schema';
import {
  ChessPuzzleUser,
  ChessPuzzleUserSchema,
} from '../../games/chess/puzzles/chess-puzzle-user.schema';
import {
  Referral,
  ReferralSchema,
} from '../../referrals/schemas/referral.schema';
import {
  ReferralReward,
  ReferralRewardSchema,
} from '../../referrals/schemas/referral-reward.schema';
import {
  WeeklyLeague,
  WeeklyLeagueSchema,
} from '../../leagues/schemas/weekly-league.schema';
import {
  GameNightEvent,
  GameNightEventSchema,
} from '../../events/schemas/event.schema';
import {
  Tournament,
  TournamentSchema,
} from '../../tournaments/schemas/tournament.schema';
import {
  GameReplay,
  GameReplaySchema,
} from '../../games/schemas/game-replay.schema';
import { GameRoom, GameRoomSchema } from '../../games/schemas/game-room.schema';
import { Season, SeasonSchema } from '../../seasons/schemas/season.schema';
import {
  DataExportRequest,
  DataExportRequestSchema,
} from '../schemas/data-export-request.schema';
import {
  MarketingPreference,
  MarketingPreferenceSchema,
} from '../marketing/marketing-preference.schema';

/** Placeholder shown wherever a deleted user's name used to appear. */
export const DELETED_USER_LABEL = 'Deleted user';

export interface ModelRef {
  name: string;
  schema: Schema;
}

/**
 * One declarative erasure step. Every step matches the user id both as a
 * string and as an ObjectId, because collections store it either way.
 *
 * - `delete`: remove every document where any of `fields` is the user.
 * - `pullValue`: remove the user id from a primitive array (`users: [id]`).
 * - `pullObject`: remove sub-documents whose `idField` is the user.
 * - `scrubArray`: keep sub-documents (shared game records) but overwrite
 *   identifying fields on the user's own entries.
 */
export type ErasureStep =
  | { kind: 'delete'; model: ModelRef; fields: readonly string[] }
  | { kind: 'pullValue'; model: ModelRef; arrayField: string }
  | {
      kind: 'pullObject';
      model: ModelRef;
      arrayField: string;
      idField: string;
    }
  | {
      kind: 'scrubArray';
      model: ModelRef;
      arrayField: string;
      idField: string;
      set: Readonly<Record<string, unknown>>;
    };

const ref = (name: string, schema: Schema): ModelRef => ({ name, schema });

const byUserId = (name: string, schema: Schema): ErasureStep => ({
  kind: 'delete',
  model: ref(name, schema),
  fields: ['userId'],
});

/**
 * Personal data that is erased when an account is deleted.
 *
 * Deliberately NOT in this list (kept, pseudonymised by the anonymised user
 * tombstone, for legal record keeping; see docs/privacy/account-deletion.md):
 * wallet transactions, gem purchases, payment notes, redeemed on-chain
 * signatures. Their retention period is an owner decision.
 */
export const ERASURE_PLAN: readonly ErasureStep[] = [
  // Identity, credentials and sessions
  byUserId(UserAuth.name, UserAuthSchema),
  byUserId(UserProfile.name, UserProfileSchema),
  byUserId(UserWallet.name, UserWalletSchema),
  byUserId(RefreshToken.name, RefreshTokenSchema),
  byUserId(MagicLink.name, MagicLinkSchema),
  byUserId(PasswordResetToken.name, PasswordResetTokenSchema),
  byUserId(DataExportRequest.name, DataExportRequestSchema),
  byUserId(MarketingPreference.name, MarketingPreferenceSchema),
  // Notifications and push subscriptions
  byUserId(PushSubscription.name, PushSubscriptionSchema),
  byUserId(NotificationPreference.name, NotificationPreferenceSchema),
  byUserId(Notification.name, NotificationSchema),
  // Social graph and chat
  {
    kind: 'delete',
    model: ref(Friendship.name, FriendshipSchema),
    fields: ['requesterId', 'addresseeId'],
  },
  {
    kind: 'delete',
    model: ref(Message.name, MessageSchema),
    fields: ['senderId'],
  },
  { kind: 'pullValue', model: ref(Chat.name, ChatSchema), arrayField: 'users' },
  {
    kind: 'delete',
    model: ref(Referral.name, ReferralSchema),
    fields: ['referrerId', 'referredUserId'],
  },
  byUserId(ReferralReward.name, ReferralRewardSchema),
  // Progress, collections and activity
  byUserId(ArcadePetCollection.name, ArcadePetCollectionSchema),
  byUserId(ActivityFeedItem.name, ActivityFeedItemSchema),
  byUserId(UserAchievement.name, UserAchievementSchema),
  byUserId(UserDailyReward.name, UserDailyRewardSchema),
  byUserId(UserDailyChallenge.name, UserDailyChallengeSchema),
  byUserId(UserInventoryItem.name, UserInventoryItemSchema),
  byUserId(BattlePassProgress.name, BattlePassProgressSchema),
  byUserId(SocialRewardClaim.name, SocialRewardClaimSchema),
  byUserId(EngagementEvent.name, EngagementEventSchema),
  byUserId(GameHistoryHidden.name, GameHistoryHiddenSchema),
  // Stats and rankings
  byUserId(LeaderboardEntry.name, LeaderboardEntrySchema),
  byUserId(RankingEntry.name, RankingEntrySchema),
  byUserId(PlayerStats.name, PlayerStatsSchema),
  byUserId(SoloScore.name, SoloScoreSchema),
  byUserId(SoloRating.name, SoloRatingSchema),
  byUserId(PlayerStatRecord.name, PlayerStatRecordSchema),
  byUserId(ChessProfile.name, ChessProfileSchema),
  byUserId(ChessUserCosmetic.name, ChessUserCosmeticSchema),
  byUserId(ChessSubscriptionUser.name, ChessSubscriptionUserSchema),
  byUserId(ChessBattlePassUser.name, ChessBattlePassUserSchema),
  byUserId(ChessPuzzleRush.name, ChessPuzzleRushSchema),
  byUserId(ChessPuzzleUser.name, ChessPuzzleUserSchema),
  // Shared records: remove the user from participant lists
  {
    kind: 'pullObject',
    model: ref(WeeklyLeague.name, WeeklyLeagueSchema),
    arrayField: 'participants',
    idField: 'userId',
  },
  {
    kind: 'pullObject',
    model: ref(GameNightEvent.name, GameNightEventSchema),
    arrayField: 'participants',
    idField: 'userId',
  },
  {
    kind: 'pullObject',
    model: ref(Tournament.name, TournamentSchema),
    arrayField: 'registrations',
    idField: 'userId',
  },
  // Shared game records are kept but anonymised
  {
    kind: 'scrubArray',
    model: ref(GameReplay.name, GameReplaySchema),
    arrayField: 'players',
    idField: 'id',
    set: { displayName: DELETED_USER_LABEL },
  },
  {
    kind: 'scrubArray',
    model: ref(GameRoom.name, GameRoomSchema),
    arrayField: 'chatLogs',
    idField: 'senderId',
    set: { senderName: DELETED_USER_LABEL, message: '' },
  },
  {
    kind: 'scrubArray',
    model: ref(Season.name, SeasonSchema),
    arrayField: 'champions',
    idField: 'userId',
    set: { username: null },
  },
];

/** Stable key for a step, used in the per-run summary. */
export function stepKey(step: ErasureStep): string {
  return `${step.model.name}:${step.kind}`;
}
