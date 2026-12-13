import type {
  AppealStatus,
  DecisionGround,
  ModerationAction,
  ReportReason,
  ReportStatus,
  ReportTargetType,
  SanctionAction,
} from './moderation.constants';
import type {
  NoticeSubmitter,
  ReportNote,
  ReportSnapshot,
} from './schemas/report.schema';

export type ReportOutcome = 'pending' | 'action_taken' | 'no_action';

/** What a reporter sees about their own report. */
export interface MyReportView {
  id: string;
  reference: string;
  targetType: ReportTargetType;
  reason: ReportReason;
  status: ReportStatus;
  /** Coarse outcome only; never reveals the sanction applied to someone else. */
  outcome: ReportOutcome;
  createdAt: string;
  resolvedAt: string | null;
}

export interface CreateReportResult {
  id: string;
  reference: string;
  duplicate: boolean;
}

export interface AdminReportView {
  id: string;
  reference: string;
  reporterId: string | null;
  reporterName: string | null;
  targetType: ReportTargetType;
  targetId: string;
  targetUserId: string | null;
  targetUserName: string | null;
  roomId: string | null;
  chatId: string | null;
  reason: ReportReason;
  details: string;
  snapshot:
    (Omit<ReportSnapshot, 'capturedAt'> & { capturedAt: string }) | null;
  notice: NoticeSubmitter | null;
  status: ReportStatus;
  resolution: {
    action: ModerationAction;
    moderatorId: string;
    resolvedAt: string;
    sanctionId: string | null;
  } | null;
  notes: (Omit<ReportNote, 'createdAt'> & { createdAt: string })[];
  createdAt: string;
  /** Other open reports against the same user (helps spot patterns). */
  relatedOpenCount?: number;
}

export interface AdminReportsPage {
  items: AdminReportView[];
  total: number;
  page: number;
  limit: number;
  counts: Record<ReportStatus, number>;
}

/** DSA Art. 17 statement of reasons as shown to the affected user. */
export interface DecisionView {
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
  /** Appeal window end (DSA Art. 20: at least six months). */
  appealDeadline: string;
}

export interface AdminDecisionView extends DecisionView {
  userId: string;
  userName: string | null;
  moderatorId: string;
  reportId: string | null;
}

export interface AuditEntryView {
  id: string;
  actorId: string;
  action: string;
  reportId: string | null;
  sanctionId: string | null;
  targetUserId: string | null;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface NoticeReceipt {
  reference: string;
  receivedAt: string;
}

export interface NoticeStatusView {
  reference: string;
  status: ReportStatus;
  outcome: ReportOutcome;
  receivedAt: string;
  resolvedAt: string | null;
}
