/**
 * Shared vocabulary for the moderation module (reports, sanctions, appeals).
 * Values are persisted, so only ever append.
 */

export const REPORT_TARGET_TYPES = [
  'user',
  'chat_message',
  'room_message',
  'profile',
  'room',
  'illegal_content_notice',
] as const;
export type ReportTargetType = (typeof REPORT_TARGET_TYPES)[number];

/** Target types an authenticated user may report from inside the app. */
export const USER_REPORT_TARGET_TYPES = [
  'user',
  'chat_message',
  'room_message',
  'profile',
  'room',
] as const satisfies readonly ReportTargetType[];

export const REPORT_REASONS = [
  'spam',
  'harassment',
  'hate_speech',
  'sexual_content',
  'violence_threats',
  'self_harm',
  'child_safety',
  'cheating',
  'impersonation',
  'inappropriate_name',
  'scam_fraud',
  'illegal_content',
  'other',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_STATUSES = ['open', 'actioned', 'dismissed'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const MODERATION_ACTIONS = [
  'dismiss',
  'warn',
  'mute',
  'ban',
  'remove_content',
  'reset_username',
  'reset_avatar',
] as const;
export type ModerationAction = (typeof MODERATION_ACTIONS)[number];

/** Actions that restrict the affected user and therefore need a statement of reasons. */
export const SANCTION_ACTIONS = [
  'warn',
  'mute',
  'ban',
  'remove_content',
  'reset_username',
  'reset_avatar',
] as const;
export type SanctionAction = (typeof SANCTION_ACTIONS)[number];

export const DECISION_GROUNDS = ['terms_violation', 'illegal_content'] as const;
export type DecisionGround = (typeof DECISION_GROUNDS)[number];

export const APPEAL_STATUSES = [
  'none',
  'pending',
  'upheld',
  'reversed',
] as const;
export type AppealStatus = (typeof APPEAL_STATUSES)[number];

export const CHAT_FILTER_MODES = ['mask', 'reject', 'off'] as const;
export type ChatFilterMode = (typeof CHAT_FILTER_MODES)[number];

/** Conservative defaults; all overridable via admin settings or env. */
export const MODERATION_DEFAULTS = {
  chatFilterMode: 'mask' as ChatFilterMode,
  maxReportsPerDay: 20,
  maxNoticesPerIpPerDay: 10,
  maxMuteHours: 24 * 30,
  maxBanHours: 24 * 365,
  cacheTtlMs: 30_000,
} as const;

export const MAX_REPORT_DETAILS_LENGTH = 1000;
export const MAX_NOTE_LENGTH = 2000;
export const MAX_STATEMENT_LENGTH = 2000;
export const MAX_APPEAL_LENGTH = 2000;
export const MAX_SNAPSHOT_LENGTH = 2000;
