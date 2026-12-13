// PostHog adapter (roadmap 6C). posthog-js is dynamically imported so the
// bundle stays untouched unless NEXT_PUBLIC_ANALYTICS_PROVIDER=posthog and
// the visitor allows it. Autocapture is disabled: only explicit funnel events
// and pageviews go out.
//
// Consent modes (see features/consent/lib/analytics-gate.ts):
// - `full`: initialized with cookie + localStorage persistence.
// - `memory`: cookieless, nothing is written to the device.
// - `off`: never loaded; if it was loaded, capturing stops and persistence
//   drops to memory (the consent manager purges `ph_*` storage).

import type { AnalyticsPayload } from '@/shared/lib/analytics';
import type { PostHogMode } from '@/features/consent/lib/analytics-gate';

type PostHogPersistence = 'localStorage+cookie' | 'memory';

type PostHogClient = {
  capture: (event: string, props?: Record<string, unknown>) => void;
  set_config: (config: {
    persistence?: PostHogPersistence;
    disable_persistence?: boolean;
  }) => void;
  opt_in_capturing: () => void;
  opt_out_capturing: () => void;
};

let clientPromise: Promise<PostHogClient | null> | null = null;
let currentMode: PostHogMode = 'off';

function persistenceFor(mode: Exclude<PostHogMode, 'off'>): PostHogPersistence {
  return mode === 'full' ? 'localStorage+cookie' : 'memory';
}

function load(key: string, apiHost: string, mode: 'full' | 'memory'): void {
  clientPromise = import('posthog-js')
    .then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: apiHost,
        autocapture: false,
        persistence: persistenceFor(mode),
        // The opt-in/out flag would otherwise be written to localStorage.
        opt_out_capturing_persistence_type: 'cookie',
        // Pageviews come from the provider itself; explicit events are
        // instrumented via shared/analytics/funnel.ts.
        capture_pageview: true,
      });
      return posthog as unknown as PostHogClient;
    })
    .catch(() => null);
}

/** Applies a consent mode; safe to call repeatedly. */
export function applyPostHogMode(
  key: string,
  apiHost: string,
  mode: PostHogMode,
): void {
  if (typeof window === 'undefined' || mode === currentMode) return;
  currentMode = mode;

  if (mode === 'off') {
    void clientPromise?.then((client) => {
      try {
        client?.opt_out_capturing();
        client?.set_config({
          persistence: 'memory',
          disable_persistence: true,
        });
      } catch {
        // Never let analytics break product code.
      }
    });
    return;
  }

  if (!clientPromise) {
    load(key, apiHost, mode);
    return;
  }
  void clientPromise.then((client) => {
    try {
      client?.set_config({
        persistence: persistenceFor(mode),
        disable_persistence: false,
      });
      client?.opt_in_capturing();
    } catch {
      // Never let analytics break product code.
    }
  });
}

export function sendPostHogEvent(event: string, props: AnalyticsPayload): void {
  if (typeof window === 'undefined' || !clientPromise) return;
  if (currentMode === 'off') return;
  void clientPromise.then((client) => {
    try {
      client?.capture(event, props);
    } catch {
      // Never let analytics break product code.
    }
  });
}

/** Test-only: resets module state between cases. */
export function __resetPostHogForTests(): void {
  clientPromise = null;
  currentMode = 'off';
}
