import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/lib/api-client';
import {
  classifySoloSyncError,
  SOLO_SYNC_MAX_DELAY_MS,
  soloSyncBackoffMs,
} from './soloSyncPolicy';

describe('classifySoloSyncError', () => {
  it.each([400, 401, 403, 404, 422])('treats %i as permanent', (status) => {
    expect(classifySoloSyncError(new ApiError('x', status))).toBe('permanent');
  });

  it.each([408, 429, 500, 502, 503])('treats %i as transient', (status) => {
    expect(classifySoloSyncError(new ApiError('x', status))).toBe('transient');
  });

  it('treats network errors without a status as transient', () => {
    expect(classifySoloSyncError(new TypeError('Failed to fetch'))).toBe(
      'transient',
    );
    expect(classifySoloSyncError(null)).toBe('transient');
  });
});

describe('soloSyncBackoffMs', () => {
  it('grows exponentially and is capped', () => {
    expect(soloSyncBackoffMs(1)).toBe(30_000);
    expect(soloSyncBackoffMs(2)).toBe(60_000);
    expect(soloSyncBackoffMs(3)).toBe(120_000);
    expect(soloSyncBackoffMs(20)).toBe(SOLO_SYNC_MAX_DELAY_MS);
  });
});
