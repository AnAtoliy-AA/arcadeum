import { describe, expect, it } from 'vitest';
import {
  ALL_DENIED,
  ALL_GRANTED,
  createRecord,
  decodeRecord,
  defaultChoices,
  effectiveChoices,
  encodeRecord,
  isAllowed,
} from './consent';
import { CONSENT_VERSION } from './types';

const NOW = new Date('2026-11-29T12:00:00.000Z');

describe('consent record codec', () => {
  it('round-trips a record with version and timestamp', () => {
    const record = createRecord(
      'custom',
      { ...ALL_DENIED, analytics: true },
      false,
      NOW,
    );
    expect(record).toEqual({
      v: CONSENT_VERSION,
      ts: '2026-11-29T12:00:00.000Z',
      method: 'custom',
      choices: { preferences: false, analytics: true, marketing: false },
      gpc: false,
    });
    expect(decodeRecord(encodeRecord(record))).toEqual(record);
  });

  it('never stores marketing consent while GPC is on', () => {
    const record = createRecord('accept_all', ALL_GRANTED, true, NOW);
    expect(record.choices.marketing).toBe(false);
    expect(record.choices.analytics).toBe(true);
    expect(record.gpc).toBe(true);
  });

  it.each([
    ['empty', ''],
    ['not JSON', '%7Bnope'],
    [
      'an outdated version',
      encodeURIComponent(
        JSON.stringify({
          v: 0,
          ts: NOW.toISOString(),
          method: 'accept_all',
          choices: ALL_GRANTED,
        }),
      ),
    ],
    [
      'a bad timestamp',
      encodeURIComponent(
        JSON.stringify({
          v: CONSENT_VERSION,
          ts: 'later',
          method: 'accept_all',
          choices: ALL_GRANTED,
        }),
      ),
    ],
    [
      'an unknown method',
      encodeURIComponent(
        JSON.stringify({
          v: CONSENT_VERSION,
          ts: NOW.toISOString(),
          method: 'maybe',
          choices: ALL_GRANTED,
        }),
      ),
    ],
    [
      'a missing category',
      encodeURIComponent(
        JSON.stringify({
          v: CONSENT_VERSION,
          ts: NOW.toISOString(),
          method: 'custom',
          choices: { preferences: true, analytics: true },
        }),
      ),
    ],
    [
      'a non-boolean choice',
      encodeURIComponent(
        JSON.stringify({
          v: CONSENT_VERSION,
          ts: NOW.toISOString(),
          method: 'custom',
          choices: { ...ALL_DENIED, analytics: 'yes' },
        }),
      ),
    ],
  ])('treats %s as no decision', (_label, raw) => {
    expect(decodeRecord(raw)).toBeNull();
  });
});

describe('effective choices', () => {
  it('opt-in regions default every optional category to off', () => {
    expect(defaultChoices('opt-in', false)).toEqual(ALL_DENIED);
    const ctx = { record: null, regime: 'opt-in' as const, gpc: false };
    expect(isAllowed(ctx, 'analytics')).toBe(false);
    expect(isAllowed(ctx, 'preferences')).toBe(false);
    expect(isAllowed(ctx, 'necessary')).toBe(true);
  });

  it('opt-out regions allow analytics until the visitor objects', () => {
    expect(defaultChoices('opt-out', false)).toEqual({
      preferences: true,
      analytics: true,
      marketing: false,
    });
  });

  it('GPC turns analytics off by default in opt-out regions', () => {
    expect(defaultChoices('opt-out', true).analytics).toBe(false);
  });

  it('a stored choice wins over regional defaults', () => {
    const record = createRecord('reject_all', ALL_DENIED, false, NOW);
    expect(effectiveChoices({ record, regime: 'opt-out', gpc: false })).toEqual(
      ALL_DENIED,
    );
  });

  it('GPC that appears after consent still blocks marketing', () => {
    const record = createRecord('accept_all', ALL_GRANTED, false, NOW);
    const choices = effectiveChoices({ record, regime: 'opt-out', gpc: true });
    expect(choices.marketing).toBe(false);
    expect(choices.analytics).toBe(true);
  });
});
