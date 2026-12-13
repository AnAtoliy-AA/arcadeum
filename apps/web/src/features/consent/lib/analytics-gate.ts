// Maps the consent state to what each analytics tool may do. Pure, so the
// gating rules are unit-testable without a browser.

import type { ConsentContext } from '../model/consent';
import { isAllowed } from '../model/consent';

/** `full`: cookies + localStorage; `memory`: cookieless, nothing stored. */
export type PostHogMode = 'full' | 'memory' | 'off';

export type AnalyticsGate = {
  /** Cookie-based PostHog mode. */
  posthog: PostHogMode;
  /** Cookieless tools: Plausible, Vercel Web Analytics, Speed Insights. */
  cookieless: boolean;
  /** First-party UTM / referral attribution in localStorage. */
  attribution: boolean;
};

export const ANALYTICS_OFF: AnalyticsGate = {
  posthog: 'off',
  cookieless: false,
  attribution: false,
};

export function analyticsGate(
  context: ConsentContext & { ready: boolean },
  cookielessRequiresConsent: boolean,
): AnalyticsGate {
  // Nothing runs until the stored choice and regional signals are known.
  if (!context.ready) return ANALYTICS_OFF;
  const consented = isAllowed(context, 'analytics');
  if (consented) {
    return { posthog: 'full', cookieless: true, attribution: true };
  }
  if (!cookielessRequiresConsent) {
    return { posthog: 'memory', cookieless: true, attribution: false };
  }
  return ANALYTICS_OFF;
}
