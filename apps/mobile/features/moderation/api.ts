import { resolveApiUrl } from '@/lib/apiBase';
import {
  fetchWithRefresh,
  type FetchWithRefreshOptions,
} from '@/lib/fetchWithRefresh';
import { ModerationApiError } from './lib/reportErrors';
import type {
  BlockedUser,
  CreateReportPayload,
  CreateReportResult,
} from './types';

async function request<T>(
  path: string,
  init: RequestInit,
  auth: FetchWithRefreshOptions,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set('Content-Type', 'application/json');
  const res = await fetchWithRefresh(
    resolveApiUrl(path),
    { ...init, headers },
    // The UI shows its own friendly messages, so skip the global error toast.
    { ...auth, suppressErrorToast: true },
  );
  if (!res.ok) throw new ModerationApiError(res.status);
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Same endpoints the web app uses (backend PRs #1733 and #1744). */
export const moderationApi = {
  createReport: (
    auth: FetchWithRefreshOptions,
    payload: CreateReportPayload,
  ): Promise<CreateReportResult> =>
    request<CreateReportResult>(
      '/moderation/reports',
      { method: 'POST', body: JSON.stringify(payload) },
      auth,
    ),

  blockUser: (auth: FetchWithRefreshOptions, userId: string): Promise<void> =>
    request<void>(
      `/auth/block/${encodeURIComponent(userId)}`,
      { method: 'POST' },
      auth,
    ),

  unblockUser: (auth: FetchWithRefreshOptions, userId: string): Promise<void> =>
    request<void>(
      `/auth/block/${encodeURIComponent(userId)}`,
      { method: 'DELETE' },
      auth,
    ),

  listBlocked: (auth: FetchWithRefreshOptions): Promise<BlockedUser[]> =>
    request<BlockedUser[]>('/auth/blocked', { method: 'GET' }, auth),
};
