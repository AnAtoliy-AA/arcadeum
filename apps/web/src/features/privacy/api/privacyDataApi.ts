import { apiClient } from '@/shared/lib/api-client';
import { resolveApiUrl } from '@/shared/lib/api-base';

/** Mirrors `DataExportView` in apps/be/src/privacy/data-export.service.ts. */
export interface DataExportView {
  id: string;
  status: 'pending' | 'processing' | 'ready' | 'failed' | 'expired';
  requestedAt: string;
  completedAt: string | null;
  expiresAt: string | null;
  sizeBytes: number | null;
  downloadToken?: string;
}

export interface DataExportStatus {
  latest: DataExportView | null;
  nextAllowedAt: string | null;
  linkTtlHours: number;
}

/** Mirrors `MarketingPreferencesView` in the BE marketing module. */
export interface MarketingPreferences {
  emailMarketing: boolean;
  emailMarketingUpdatedAt: string | null;
  pushPromotions: boolean;
  pushPromotionsUpdatedAt: string | null;
}

export type MarketingUpdate = Partial<
  Pick<MarketingPreferences, 'emailMarketing' | 'pushPromotions'>
>;

export const dataExportApi = {
  getStatus(token: string): Promise<DataExportStatus> {
    return apiClient.fetch<DataExportStatus>('/privacy/data-export', {
      token,
      cache: 'no-store',
    });
  },
  request(token: string): Promise<DataExportStatus> {
    return apiClient.fetch<DataExportStatus>('/privacy/data-export', {
      method: 'POST',
      token,
    });
  },
  createLink(id: string, token: string): Promise<DataExportView> {
    return apiClient.fetch<DataExportView>(
      `/privacy/data-export/${encodeURIComponent(id)}/link`,
      { method: 'POST', token },
    );
  },
  downloadUrl(downloadToken: string): string {
    return resolveApiUrl(
      `/privacy/data-export/download?token=${encodeURIComponent(downloadToken)}`,
    );
  },
};

export const marketingApi = {
  get(token: string): Promise<MarketingPreferences> {
    return apiClient.fetch<MarketingPreferences>('/privacy/marketing', {
      token,
      cache: 'no-store',
    });
  },
  update(patch: MarketingUpdate, token: string): Promise<MarketingPreferences> {
    return apiClient.fetch<MarketingPreferences>('/privacy/marketing', {
      method: 'PUT',
      data: patch,
      token,
    });
  },
  unsubscribe(unsubscribeToken: string): Promise<void> {
    return apiClient.fetch<void>('/privacy/marketing/unsubscribe', {
      method: 'POST',
      data: { token: unsubscribeToken },
      token: '',
    });
  },
};
