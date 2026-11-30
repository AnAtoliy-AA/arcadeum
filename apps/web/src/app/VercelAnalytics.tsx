'use client';

import dynamic from 'next/dynamic';
import { useConsentStore } from '@/features/consent/model/consentStore';
import { useAnalyticsGate } from '@/features/consent/lib/useAnalyticsGate';
import { analyticsGate } from '@/features/consent/lib/analytics-gate';
import { analyticsConfig } from '@/shared/config/analytics-config';

const SpeedInsights = dynamic(
  () => import('@vercel/speed-insights/next').then((m) => m.SpeedInsights),
  { ssr: false },
);

const Analytics = dynamic(
  () => import('@vercel/analytics/react').then((m) => m.Analytics),
  { ssr: false },
);

/**
 * Checked at send time: once loaded, the scripts cannot be removed, so a
 * later "reject analytics" must drop their beacons.
 */
function allowedNow(): boolean {
  return analyticsGate(
    useConsentStore.getState(),
    analyticsConfig.cookielessRequiresConsent,
  ).cookieless;
}

function dropUnlessAllowed<T>(event: T): T | null {
  return allowedNow() ? event : null;
}

/** Vercel Web Analytics + Speed Insights: cookieless, consent-gated. */
export function VercelAnalytics() {
  const { cookieless } = useAnalyticsGate();
  if (!cookieless) return null;
  return (
    <>
      <SpeedInsights beforeSend={dropUnlessAllowed} />
      <Analytics beforeSend={dropUnlessAllowed} />
    </>
  );
}
