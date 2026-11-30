// Plausible adapter (roadmap 6C). Cookieless and privacy-first, but still
// gated on analytics consent by default (see analytics-config.ts). Uses the
// official queue shim so events emitted before the script finishes loading
// are replayed once it arrives.

import type { AnalyticsPayload } from '@/shared/lib/analytics';

type PlausibleOptions = { props?: Record<string, unknown> };
type PlausibleFn = {
  (event: string, options?: PlausibleOptions): void;
  q?: unknown[];
};

declare global {
  interface Window {
    plausible?: PlausibleFn;
  }
}

const SCRIPT_ATTR = 'data-analytics-provider';
/** Plausible's documented per-browser exclusion flag. */
export const PLAUSIBLE_IGNORE_KEY = 'plausible_ignore';

let enabled = false;

/**
 * Pauses or resumes Plausible after consent changes. A loaded script cannot
 * be unloaded, so pausing sets Plausible's own exclusion flag, which its
 * script checks before every pageview and event.
 */
export function setPlausibleEnabled(next: boolean): void {
  enabled = next;
  if (typeof window === 'undefined') return;
  try {
    if (next) window.localStorage.removeItem(PLAUSIBLE_IGNORE_KEY);
    else if (document.querySelector(`script[${SCRIPT_ATTR}="plausible"]`))
      window.localStorage.setItem(PLAUSIBLE_IGNORE_KEY, 'true');
  } catch {
    // Storage can throw in private mode.
  }
}

export function loadPlausible(domain: string, apiHost: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.querySelector(`script[${SCRIPT_ATTR}="plausible"]`)) return;

  // Queue shim from https://plausible.io/docs/custom-events — the real script
  // replaces window.plausible and processes anything queued meanwhile.
  const plausible =
    window.plausible ??
    (((event: string, options?: PlausibleOptions) => {
      const fn = window.plausible;
      if (!fn) return;
      (fn.q = fn.q ?? []).push([event, options]);
    }) as PlausibleFn);
  window.plausible = plausible;

  const script = document.createElement('script');
  script.src = `${apiHost}/js/script.js`;
  script.defer = true;
  script.dataset.domain = domain;
  script.setAttribute(SCRIPT_ATTR, 'plausible');
  document.head.appendChild(script);
}

export function sendPlausibleEvent(
  event: string,
  props: AnalyticsPayload,
): void {
  if (typeof window === 'undefined' || !enabled) return;
  try {
    window.plausible?.(event, props ? { props } : undefined);
  } catch {
    // Never let analytics break product code.
  }
}
