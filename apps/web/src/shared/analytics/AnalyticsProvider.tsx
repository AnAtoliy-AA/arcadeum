'use client';

// Mounts the configured analytics provider (roadmap 6C), gated on cookie
// consent. Renders nothing and is a no-op when analytics env vars are absent.
// Campaign attribution is captured only with analytics consent.

import { useEffect } from 'react';
import { analyticsConfig } from '@/shared/config/analytics-config';
import {
  discardQueuedAnalytics,
  setAnalyticsDispatcher,
} from '@/shared/lib/analytics';
import { useAnalyticsGate } from '@/features/consent/lib/useAnalyticsGate';
import { captureAttribution } from './attribution';
import { checkDay2Return } from './milestones';
import {
  loadPlausible,
  sendPlausibleEvent,
  setPlausibleEnabled,
} from './providers/plausible';
import { applyPostHogMode, sendPostHogEvent } from './providers/posthog';

export function AnalyticsProvider() {
  const gate = useAnalyticsGate();

  useEffect(() => {
    if (gate.attribution) {
      captureAttribution(window.location.search);
      checkDay2Return();
    }
  }, [gate.attribution]);

  useEffect(() => {
    if (!analyticsConfig.enabled) return undefined;

    switch (analyticsConfig.provider) {
      case 'plausible': {
        if (!analyticsConfig.plausibleDomain) return undefined;
        setPlausibleEnabled(gate.cookieless);
        if (!gate.cookieless) break;
        loadPlausible(
          analyticsConfig.plausibleDomain,
          analyticsConfig.plausibleApiHost,
        );
        setAnalyticsDispatcher(sendPlausibleEvent);
        return () => setAnalyticsDispatcher(null);
      }
      case 'posthog': {
        if (!analyticsConfig.posthogKey) return undefined;
        applyPostHogMode(
          analyticsConfig.posthogKey,
          analyticsConfig.posthogHost,
          gate.posthog,
        );
        if (gate.posthog === 'off') break;
        setAnalyticsDispatcher(sendPostHogEvent);
        return () => setAnalyticsDispatcher(null);
      }
      default:
        return undefined;
    }
    return undefined;
  }, [gate.cookieless, gate.posthog]);

  useEffect(() => {
    if (gate.declined) discardQueuedAnalytics();
  }, [gate.declined]);

  return null;
}
