import { apiClient, type ApiClientOptions } from '@/shared/lib/api-client';
import type {
  CreateReportPayload,
  CreateReportResult,
  Decision,
  MyReport,
  NoticePayload,
  NoticeReceipt,
  NoticeStatus,
} from './types';

export const moderationApi = {
  createReport: (
    payload: CreateReportPayload,
    options?: ApiClientOptions,
  ): Promise<CreateReportResult> =>
    apiClient.post<CreateReportResult>('/moderation/reports', payload, options),

  listMyReports: (options?: ApiClientOptions): Promise<MyReport[]> =>
    apiClient.get<MyReport[]>('/moderation/reports/mine', options),

  listMyDecisions: (options?: ApiClientOptions): Promise<Decision[]> =>
    apiClient.get<Decision[]>('/moderation/decisions', options),

  appeal: (
    decisionId: string,
    text: string,
    options?: ApiClientOptions,
  ): Promise<Decision> =>
    apiClient.post<Decision>(
      `/moderation/decisions/${encodeURIComponent(decisionId)}/appeal`,
      { text },
      options,
    ),

  blockUser: (userId: string, options?: ApiClientOptions): Promise<void> =>
    apiClient.post<void>(
      `/auth/block/${encodeURIComponent(userId)}`,
      undefined,
      options,
    ),

  unblockUser: (userId: string, options?: ApiClientOptions): Promise<void> =>
    apiClient.delete<void>(
      `/auth/block/${encodeURIComponent(userId)}`,
      options,
    ),

  listBlockedIds: async (options?: ApiClientOptions): Promise<string[]> => {
    const rows = await apiClient.get<{ id: string }[]>(
      '/auth/blocked',
      options,
    );
    return rows.map((r) => r.id);
  },

  /** Public DSA Art. 16 notice: no account needed. */
  submitNotice: (
    payload: NoticePayload,
    options?: ApiClientOptions,
  ): Promise<NoticeReceipt> =>
    apiClient.post<NoticeReceipt>('/moderation/notices', payload, options),

  noticeStatus: (
    reference: string,
    options?: ApiClientOptions,
  ): Promise<NoticeStatus> =>
    apiClient.get<NoticeStatus>(
      `/moderation/notices/${encodeURIComponent(reference)}`,
      options,
    ),
};
