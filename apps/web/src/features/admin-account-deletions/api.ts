import { apiClient } from '@/shared/lib/api-client';

export const ADMIN_DELETION_STATUSES = [
  'pending',
  'processing',
  'completed',
  'failed',
  'cancelled',
] as const;
export type AdminDeletionStatus = (typeof ADMIN_DELETION_STATUSES)[number];

/** Mirrors `AdminAccountDeletionItem` in apps/be/src/privacy. */
export interface AdminAccountDeletion {
  id: string;
  userId: string;
  username: string | null;
  status: AdminDeletionStatus;
  source: 'user' | 'admin' | 'retention';
  requestedAt: string;
  scheduledFor: string;
  completedAt: string | null;
  cancelledAt: string | null;
  lastError: string | null;
  summary: Record<string, number> | null;
}

export interface AdminAccountDeletionList {
  items: AdminAccountDeletion[];
  total: number;
  page: number;
  limit: number;
}

export function fetchAccountDeletions(
  accessToken: string,
  status: AdminDeletionStatus | null,
): Promise<AdminAccountDeletionList> {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiClient.get<AdminAccountDeletionList>(
    `/admin/account-deletions${query}`,
    { token: accessToken },
  );
}

export function processAccountDeletion(
  id: string,
  accessToken: string,
): Promise<AdminAccountDeletion> {
  return apiClient.post<AdminAccountDeletion>(
    `/admin/account-deletions/${encodeURIComponent(id)}/process`,
    undefined,
    { token: accessToken },
  );
}

export function cancelAccountDeletion(
  id: string,
  accessToken: string,
): Promise<AdminAccountDeletion> {
  return apiClient.post<AdminAccountDeletion>(
    `/admin/account-deletions/${encodeURIComponent(id)}/cancel`,
    undefined,
    { token: accessToken },
  );
}
