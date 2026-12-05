/** Mirrors apps/be/src/moderation/moderation.constants.ts (append-only). */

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

export type UserReportTargetType =
  'user' | 'chat_message' | 'room_message' | 'profile' | 'room';

export type ReportStatus = 'open' | 'actioned' | 'dismissed';
export type ReportOutcome = 'pending' | 'action_taken' | 'no_action';

export type SanctionAction =
  | 'warn'
  | 'mute'
  | 'ban'
  | 'remove_content'
  | 'reset_username'
  | 'reset_avatar';

export type AppealStatus = 'none' | 'pending' | 'upheld' | 'reversed';
export type DecisionGround = 'terms_violation' | 'illegal_content';

export interface CreateReportPayload {
  targetType: UserReportTargetType;
  targetId: string;
  roomId?: string;
  reason: ReportReason;
  details?: string;
}

export interface CreateReportResult {
  id: string;
  reference: string;
  duplicate: boolean;
}

export interface MyReport {
  id: string;
  reference: string;
  targetType: UserReportTargetType | 'illegal_content_notice';
  reason: ReportReason;
  status: ReportStatus;
  outcome: ReportOutcome;
  createdAt: string;
  resolvedAt: string | null;
}

export interface Decision {
  id: string;
  action: SanctionAction;
  ground: DecisionGround;
  groundReference: string;
  statement: string;
  automated: boolean;
  contentSnapshot: string | null;
  until: string | null;
  active: boolean;
  createdAt: string;
  appealStatus: AppealStatus;
  appealText: string | null;
  appealResolutionNote: string | null;
  appealDeadline: string;
}

/** What the report dialog needs to know about the thing being reported. */
export interface ReportTarget {
  targetType: UserReportTargetType;
  targetId: string;
  roomId?: string;
  /** Display name of the person responsible, for the dialog heading. */
  subjectName?: string;
  /** Short preview of the reported content. */
  preview?: string;
  /** User id to offer blocking for, when known. */
  blockUserId?: string;
}

export interface NoticePayload {
  location: string;
  reason: ReportReason;
  explanation: string;
  name?: string;
  email?: string;
  goodFaith: true;
  isAuthority?: boolean;
  locale?: string;
}

export interface NoticeReceipt {
  reference: string;
  receivedAt: string;
}

export interface NoticeStatus {
  reference: string;
  status: ReportStatus;
  outcome: ReportOutcome;
  receivedAt: string;
  resolvedAt: string | null;
}
