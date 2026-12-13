import type {
  AccountDeletionSource,
  AccountDeletionStatus,
} from './schemas/account-deletion-request.schema';

export interface AccountDeletionStatusView {
  /** `none` when there is no pending request. */
  status: 'none' | 'pending';
  requestedAt: string | null;
  scheduledFor: string | null;
  graceDays: number;
}

export interface AdminAccountDeletionItem {
  id: string;
  userId: string;
  username: string | null;
  status: AccountDeletionStatus;
  source: AccountDeletionSource;
  requestedAt: string;
  scheduledFor: string;
  completedAt: string | null;
  cancelledAt: string | null;
  lastError: string | null;
  summary: Record<string, number> | null;
}

export interface AdminAccountDeletionList {
  items: AdminAccountDeletionItem[];
  total: number;
  page: number;
  limit: number;
}

export interface ProcessDueResult {
  processed: number;
  failed: number;
}
