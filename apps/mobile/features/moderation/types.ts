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

export interface BlockedUser {
  id: string;
  username?: string;
  displayName?: string | null;
}

/** What the report sheet needs to know about the thing being reported. */
export interface ReportTarget {
  targetType: UserReportTargetType;
  targetId: string;
  roomId?: string;
  /** Display name of the person responsible, for the heading. */
  subjectName?: string;
  /** Short preview of the reported content. */
  preview?: string;
  /** User id to offer blocking for, when known. */
  blockUserId?: string;
}

export const MAX_REPORT_DETAILS = 1000;
