'use client';

import { useEffect, useMemo } from 'react';
import { analyticsConfig } from '@/shared/config/analytics-config';
import { useConsentStore } from '../model/consentStore';
import { analyticsGate, type AnalyticsGate } from './analytics-gate';

/**
 * Current analytics permissions. Initializes the consent store on mount,
 * so analytics in the root layout works even where no banner is mounted.
 */
export function useAnalyticsGate(): AnalyticsGate & { declined: boolean } {
  const ready = useConsentStore((s) => s.ready);
  const record = useConsentStore((s) => s.record);
  const regime = useConsentStore((s) => s.regime);
  const gpc = useConsentStore((s) => s.gpc);
  const init = useConsentStore((s) => s.init);

  useEffect(() => {
    init();
  }, [init]);

  return useMemo(() => {
    const gate = analyticsGate(
      { ready, record, regime, gpc },
      analyticsConfig.cookielessRequiresConsent,
    );
    const declined = record !== null && !record.choices.analytics;
    return { ...gate, declined };
  }, [ready, record, regime, gpc]);
}
