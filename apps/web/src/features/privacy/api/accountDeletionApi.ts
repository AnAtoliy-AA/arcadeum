import { apiClient } from '@/shared/lib/api-client';

/** Mirrors `AccountDeletionStatusView` in apps/be/src/privacy. */
export interface AccountDeletionStatus {
  status: 'none' | 'pending';
  requestedAt: string | null;
  scheduledFor: string | null;
  graceDays: number;
}

export interface RequestAccountDeletionPayload {
  confirmation: string;
  password?: string;
  reason?: string;
}

const BASE = '/privacy/account-deletion';

export const accountDeletionApi = {
  getStatus(token: string): Promise<AccountDeletionStatus> {
    return apiClient.fetch<AccountDeletionStatus>(BASE, {
      token,
      cache: 'no-store',
    });
  },

  request(
    payload: RequestAccountDeletionPayload,
    token: string,
  ): Promise<AccountDeletionStatus> {
    return apiClient.fetch<AccountDeletionStatus>(BASE, {
      method: 'POST',
      data: payload,
      token,
    });
  },

  cancel(token: string): Promise<AccountDeletionStatus> {
    return apiClient.fetch<AccountDeletionStatus>(BASE, {
      method: 'DELETE',
      token,
    });
  },
};
