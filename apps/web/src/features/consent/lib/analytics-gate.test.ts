import { describe, expect, it } from 'vitest';
import { createRecord, ALL_DENIED, ALL_GRANTED } from '../model/consent';
import { ANALYTICS_OFF, analyticsGate } from './analytics-gate';

const accepted = createRecord('accept_all', ALL_GRANTED, false);
const rejected = createRecord('reject_all', ALL_DENIED, false);

describe('analyticsGate', () => {
  it('runs nothing before the consent state is known', () => {
    expect(
      analyticsGate(
        { ready: false, record: accepted, regime: 'opt-out', gpc: false },
        true,
      ),
    ).toEqual(ANALYTICS_OFF);
  });

  it('opt-in visitors without a decision get no analytics at all', () => {
    expect(
      analyticsGate(
        { ready: true, record: null, regime: 'opt-in', gpc: false },
        true,
      ),
    ).toEqual(ANALYTICS_OFF);
  });

  it('analytics consent enables cookie-based PostHog and cookieless tools', () => {
    expect(
      analyticsGate(
        { ready: true, record: accepted, regime: 'opt-in', gpc: false },
        true,
      ),
    ).toEqual({ posthog: 'full', cookieless: true, attribution: true });
  });

  it('a rejection stops cookieless analytics by default', () => {
    expect(
      analyticsGate(
        { ready: true, record: rejected, regime: 'opt-in', gpc: false },
        true,
      ),
    ).toEqual(ANALYTICS_OFF);
  });

  it('when configured, cookieless analytics run without consent but PostHog stays memory-only', () => {
    expect(
      analyticsGate(
        { ready: true, record: rejected, regime: 'opt-in', gpc: false },
        false,
      ),
    ).toEqual({ posthog: 'memory', cookieless: true, attribution: false });
  });

  it('GPC in an opt-out region turns analytics off', () => {
    expect(
      analyticsGate(
        { ready: true, record: null, regime: 'opt-out', gpc: true },
        true,
      ),
    ).toEqual(ANALYTICS_OFF);
    expect(
      analyticsGate(
        { ready: true, record: null, regime: 'opt-out', gpc: false },
        true,
      ).posthog,
    ).toBe('full');
  });
});
