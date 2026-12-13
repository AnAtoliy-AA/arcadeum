/** Payload types for /admin/moderation (mirror apps/be/src/moderation). */
import type {
  AppealStatus,
  Decision,
  DecisionGround,
  ReportReason,
  ReportStatus,
} from '@/features/moderation/types';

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

export const ADMIN_TARGET_TYPES = [
  'user',
  'chat_message',
  'room_message',
  'profile',
  'room',
  'illegal_content_notice',
] as const;
export type AdminTargetType = (typeof ADMIN_TARGET_TYPES)[number];

export const CHAT_FILTER_MODES = ['mask', 'reject', 'off'] as const;
export type ChatFilterMode = (typeof CHAT_FILTER_MODES)[number];

export interface AdminReportSnapshot {
  content?: string | null;
  senderName?: string | null;
  username?: string | null;
  displayName?: string | null;
  avatarId?: string | null;
  roomName?: string | null;
  sentAt?: string | null;
  capturedAt: string;
}

export interface AdminNotice {
  name: string | null;
  email: string | null;
  location: string;
  goodFaith: boolean;
  isAuthority: boolean;
  locale: string | null;
}

export interface AdminReport {
  id: string;
  reference: string;
  reporterId: string | null;
  reporterName: string | null;
  targetType: AdminTargetType;
  targetId: string;
  targetUserId: string | null;
  targetUserName: string | null;
  roomId: string | null;
  chatId: string | null;
  reason: ReportReason;
  details: string;
  snapshot: AdminReportSnapshot | null;
  notice: AdminNotice | null;
  status: ReportStatus;
  resolution: {
    action: ModerationAction;
    moderatorId: string;
    resolvedAt: string;
    sanctionId: string | null;
  } | null;
  notes: { authorId: string; text: string; createdAt: string }[];
  createdAt: string;
  relatedOpenCount?: number;
}

export interface AdminReportsPage {
  items: AdminReport[];
  total: number;
  page: number;
  limit: number;
  counts: Record<ReportStatus, number>;
}

export interface AdminReportFilters {
  status?: ReportStatus;
  targetType?: AdminTargetType;
  reason?: ReportReason;
  page?: number;
}

export interface ModerationActionInput {
  action: ModerationAction;
  durationHours?: number;
  statement?: string;
  ground?: DecisionGround;
  groundReference?: string;
  targetUserId?: string;
  note?: string;
}

export interface AdminDecision extends Decision {
  userId: string;
  userName: string | null;
  moderatorId: string;
  reportId: string | null;
}

export interface AuditEntry {
  id: string;
  actorId: string;
  action: string;
  reportId: string | null;
  sanctionId: string | null;
  targetUserId: string | null;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface ModerationSettings {
  chatFilterMode: ChatFilterMode;
  blockedWords: string[];
  allowedWords: string[];
  maxReportsPerDay: number;
  builtInWordCount: number;
}

export interface ModerationSettingsInput {
  chatFilterMode?: ChatFilterMode | null;
  blockedWords?: string[];
  allowedWords?: string[];
  maxReportsPerDay?: number | null;
}

export type { AppealStatus };

export type ModActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: 'validation' | 'conflict' | 'forbidden' | 'generic' };
