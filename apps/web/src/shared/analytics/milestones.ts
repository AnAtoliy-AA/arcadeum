// Funnel milestones (roadmap 7A): visit -> first game started -> first game
// finished -> sign-up -> second day return. Each milestone below the visit is
// reported at most once per browser. The "once" bookkeeping lives in
// localStorage, which is analytics storage, so nothing is read or written
// unless the visitor consented to analytics (same gate as attribution). With
// consent withheld every function here is a no-op and no event is sent.

import { analyticsConfig } from '@/shared/config/analytics-config';
import { track } from '@/shared/lib/analytics';
import { analyticsGate } from '@/features/consent/lib/analytics-gate';
import { useConsentStore } from '@/features/consent/model/consentStore';
import { attributionEventProps } from './attribution';

export const MILESTONES_STORAGE_KEY = 'arcadeum_funnel_v1';

export const FUNNEL_MILESTONE_EVENTS = {
  firstGameStarted: 'funnel.first_game_started',
  firstGameFinished: 'funnel.first_game_finished',
  signupCompleted: 'funnel.signup_completed',
  day2Return: 'funnel.day2_return',
} as const;

export type FunnelMilestone = keyof typeof FUNNEL_MILESTONE_EVENTS;

interface MilestoneState {
  /** Local calendar day (YYYY-MM-DD) of the first consented visit. */
  firstSeen: string;
  done: FunnelMilestone[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** True when the visitor allows first-party analytics storage. */
export function milestoneStorageAllowed(): boolean {
  const s = useConsentStore.getState();
  return analyticsGate(
    { ready: s.ready, record: s.record, regime: s.regime, gpc: s.gpc },
    analyticsConfig.cookielessRequiresConsent,
  ).attribution;
}

function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

function load(now: Date): MilestoneState {
  try {
    const raw = window.localStorage.getItem(MILESTONES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MilestoneState>;
      if (
        typeof parsed.firstSeen === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(parsed.firstSeen) &&
        Array.isArray(parsed.done)
      ) {
        return {
          firstSeen: parsed.firstSeen,
          done: parsed.done.filter(
            (m): m is FunnelMilestone => m in FUNNEL_MILESTONE_EVENTS,
          ),
        };
      }
    }
  } catch {
    // Corrupt or blocked storage: start fresh, best effort.
  }
  return { firstSeen: dayKey(now), done: [] };
}

function save(state: MilestoneState): void {
  try {
    window.localStorage.setItem(MILESTONES_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode / quota: milestones are best effort.
  }
}

/** Reports a milestone the first time it happens in this browser. */
export function trackMilestoneOnce(
  milestone: FunnelMilestone,
  props: Record<string, string | number | boolean | null> = {},
  now: Date = new Date(),
): boolean {
  if (typeof window === 'undefined' || !milestoneStorageAllowed()) return false;
  const state = load(now);
  if (state.done.includes(milestone)) return false;
  state.done.push(milestone);
  save(state);
  track(FUNNEL_MILESTONE_EVENTS[milestone], {
    ...attributionEventProps(),
    ...props,
  });
  return true;
}

/**
 * Call once per visit. Remembers the first consented visit day and reports
 * `funnel.day2_return` the first time the visitor comes back on a later day.
 */
export function checkDay2Return(now: Date = new Date()): boolean {
  if (typeof window === 'undefined' || !milestoneStorageAllowed()) return false;
  const state = load(now);
  const today = dayKey(now);
  if (state.firstSeen === today) {
    save(state);
    return false;
  }
  const first = new Date(`${state.firstSeen}T00:00:00`).getTime();
  const days = Math.round(
    (new Date(`${today}T00:00:00`).getTime() - first) / DAY_MS,
  );
  return trackMilestoneOnce('day2Return', { daysSinceFirstVisit: days }, now);
}
