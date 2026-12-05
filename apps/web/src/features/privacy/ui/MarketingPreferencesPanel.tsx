'use client';

import { useCallback, useState } from 'react';
import { Checkbox } from '@arcadeum/ui/components/Checkbox/Checkbox';
import { Notice } from '@arcadeum/ui/components/Notice/Notice';
import { LoadingState } from '@arcadeum/ui/components/LoadingState/LoadingState';
import { ErrorState } from '@arcadeum/ui/components/ErrorState/ErrorState';
import { formatMessage } from '@/shared/i18n';
import type { PrivacyMessages } from '@/shared/i18n/messages/privacy';
import {
  marketingApi,
  type MarketingPreferences,
  type MarketingUpdate,
} from '../api/privacyDataApi';
import { useAuthedResource } from '../model/useAuthedResource';
import { formatDate } from '../lib/copy';

export interface MarketingPreferencesPanelProps {
  token: string;
  copy: PrivacyMessages['marketing'];
  locale: string;
}

/** Separate opt-ins for marketing email and promotional push. */
export function MarketingPreferencesPanel({
  token,
  copy,
  locale,
}: MarketingPreferencesPanelProps) {
  const resource = useAuthedResource<MarketingPreferences>(
    token,
    marketingApi.get,
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const save = useCallback(
    async (patch: MarketingUpdate) => {
      setSaving(true);
      setSaveError(false);
      try {
        resource.setData(await marketingApi.update(patch, token));
      } catch {
        setSaveError(true);
      } finally {
        setSaving(false);
      }
    },
    [resource, token],
  );

  if (resource.loadState === 'error') {
    return (
      <ErrorState
        message={copy.loadError}
        onRetry={resource.reload}
        retryLabel={copy.retry}
      />
    );
  }
  const prefs = resource.data;
  if (resource.loadState !== 'ready' || !prefs) {
    return <LoadingState message={copy.loading} />;
  }

  const updated = (iso: string | null) =>
    iso ? formatMessage(copy.updatedAt, { date: formatDate(iso, locale) }) : '';

  return (
    <div className="flex flex-col gap-3" data-testid="privacy-marketing">
      <Checkbox
        checked={prefs.emailMarketing}
        onCheckedChange={(next) => void save({ emailMarketing: next })}
        disabled={saving}
        label={copy.emailLabel}
        description={[
          copy.emailDescription,
          updated(prefs.emailMarketingUpdatedAt),
        ]
          .filter(Boolean)
          .join(' ')}
        testId="privacy-marketing-email"
      />
      <Checkbox
        checked={prefs.pushPromotions}
        onCheckedChange={(next) => void save({ pushPromotions: next })}
        disabled={saving}
        label={copy.pushLabel}
        description={[
          copy.pushDescription,
          updated(prefs.pushPromotionsUpdatedAt),
        ]
          .filter(Boolean)
          .join(' ')}
        testId="privacy-marketing-push"
      />
      {saveError && (
        <Notice tone="danger" role="alert">
          {copy.saveError}
        </Notice>
      )}
    </div>
  );
}
