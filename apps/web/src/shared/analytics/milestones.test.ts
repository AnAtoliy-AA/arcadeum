import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setAnalyticsDispatcher } from '@/shared/lib/analytics';

let allowed = true;
vi.mock('@/features/consent/lib/analytics-gate', () => ({
  analyticsGate: () => ({ attribution: allowed }),
}));
vi.mock('@/features/consent/model/consentStore', () => ({
  useConsentStore: {
    getState: () => ({ ready: true, record: null, regime: 'gdpr', gpc: false }),
  },
}));
vi.mock('./attribution', () => ({ attributionEventProps: () => ({}) }));

import {
  MILESTONES_STORAGE_KEY,
  checkDay2Return,
  trackMilestoneOnce,
} from './milestones';

const events: string[] = [];

describe('funnel milestones', () => {
  beforeEach(() => {
    allowed = true;
    events.length = 0;
    window.localStorage.clear();
    setAnalyticsDispatcher((event) => {
      events.push(event);
    });
  });

  it('reports each milestone once per browser', () => {
    expect(trackMilestoneOnce('firstGameStarted')).toBe(true);
    expect(trackMilestoneOnce('firstGameStarted')).toBe(false);
    expect(trackMilestoneOnce('firstGameFinished')).toBe(true);
    expect(events).toEqual([
      'funnel.first_game_started',
      'funnel.first_game_finished',
    ]);
  });

  it('does nothing and stores nothing without analytics consent', () => {
    allowed = false;
    expect(trackMilestoneOnce('signupCompleted')).toBe(false);
    expect(checkDay2Return()).toBe(false);
    expect(events).toEqual([]);
    expect(window.localStorage.getItem(MILESTONES_STORAGE_KEY)).toBeNull();
  });

  it('reports the day 2 return only on a later calendar day, once', () => {
    const day1 = new Date(2030, 0, 10, 12);
    expect(checkDay2Return(day1)).toBe(false);
    expect(checkDay2Return(new Date(2030, 0, 10, 23))).toBe(false);
    expect(checkDay2Return(new Date(2030, 0, 11, 9))).toBe(true);
    expect(checkDay2Return(new Date(2030, 0, 12, 9))).toBe(false);
    expect(events).toEqual(['funnel.day2_return']);
  });

  it('survives corrupt storage', () => {
    window.localStorage.setItem(MILESTONES_STORAGE_KEY, '{nope');
    expect(trackMilestoneOnce('signupCompleted')).toBe(true);
  });
});
