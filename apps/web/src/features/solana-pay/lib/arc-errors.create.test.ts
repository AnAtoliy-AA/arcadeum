import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/lib/api-client';
import { arcCreateErrorKey, isUnauthorizedError } from './arc-errors';

describe('isUnauthorizedError', () => {
  it('is true only for an ApiError with status 401', () => {
    expect(isUnauthorizedError(new ApiError('Unauthorized', 401))).toBe(true);
    expect(isUnauthorizedError(new ApiError('Forbidden', 403))).toBe(false);
    expect(isUnauthorizedError(new Error('401'))).toBe(false);
    expect(isUnauthorizedError(undefined)).toBe(false);
  });
});

describe('arcCreateErrorKey', () => {
  it('prefers the backend code', () => {
    expect(arcCreateErrorKey(new ApiError('arc.notConfigured', 503))).toBe(
      'notConfigured',
    );
    expect(arcCreateErrorKey(new ApiError('arc.wrongToken', 400))).toBe(
      'wrongToken',
    );
    expect(arcCreateErrorKey(new ApiError('arc.invalidAmount', 400))).toBe(
      'invalidAmount',
    );
  });

  it('maps 5xx to serviceUnavailable and network errors to offline', () => {
    expect(arcCreateErrorKey(new ApiError('x', 500))).toBe(
      'serviceUnavailable',
    );
    expect(arcCreateErrorKey(new TypeError('Failed to fetch'))).toBe('offline');
    const abort = new Error('aborted');
    abort.name = 'AbortError';
    expect(arcCreateErrorKey(abort)).toBe('serviceUnavailable');
  });

  it('returns null for an unknown 4xx (generic copy)', () => {
    expect(arcCreateErrorKey(new ApiError('nope', 400))).toBeNull();
    expect(arcCreateErrorKey('weird')).toBeNull();
  });
});
