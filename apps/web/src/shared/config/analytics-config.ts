// Analytics provider configuration (roadmap 6C). Everything is env-gated so a
// deployment without analytics env vars ships zero third-party scripts.
// Follows the read-once pattern from app-config.ts; NEXT_PUBLIC_ vars are
// inlined at build time, which also drives the CSP additions in next.config.ts.

export type AnalyticsProviderName = 'plausible' | 'posthog' | 'none';

type AnalyticsConfig = {
  provider: AnalyticsProviderName;
  plausibleDomain?: string;
  plausibleApiHost: string;
  posthogKey?: string;
  posthogHost: string;
  enabled: boolean;
  /**
   * Whether cookieless analytics (Plausible, Vercel Web Analytics / Speed
   * Insights, PostHog in memory-only mode) also wait for analytics consent.
   * Default true: a "reject analytics" choice stops every analytics tool.
   * Set NEXT_PUBLIC_COOKIELESS_ANALYTICS_REQUIRES_CONSENT=false to let them
   * run without consent (cookie-based PostHog always needs consent).
   */
  cookielessRequiresConsent: boolean;
};

function trim(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function readProvider(raw: string | undefined): AnalyticsProviderName {
  const normalized = trim(raw)?.toLowerCase();
  if (normalized === 'plausible') return 'plausible';
  if (normalized === 'posthog') return 'posthog';
  return 'none';
}

function readAnalyticsConfig(): AnalyticsConfig {
  const provider = readProvider(process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER);

  const plausibleDomain = trim(process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN);
  const plausibleApiHost =
    trim(process.env.NEXT_PUBLIC_PLAUSIBLE_API_HOST) ?? 'https://plausible.io';

  const posthogKey = trim(process.env.NEXT_PUBLIC_POSTHOG_KEY);
  // EU instance by default so EU visitors' data stays in the EU.
  const posthogHost =
    trim(process.env.NEXT_PUBLIC_POSTHOG_HOST) ?? 'https://eu.i.posthog.com';

  const cookielessRequiresConsent =
    trim(
      process.env.NEXT_PUBLIC_COOKIELESS_ANALYTICS_REQUIRES_CONSENT,
    )?.toLowerCase() !== 'false';

  const enabled =
    (provider === 'plausible' && !!plausibleDomain) ||
    (provider === 'posthog' && !!posthogKey);

  return {
    provider,
    plausibleDomain,
    plausibleApiHost,
    posthogKey,
    posthogHost,
    enabled,
    cookielessRequiresConsent,
  };
}

export const analyticsConfig = readAnalyticsConfig();
