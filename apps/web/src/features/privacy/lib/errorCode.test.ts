import { describe, it, expect } from 'vitest';
import { ApiError } from '@/shared/lib/api-client';
import { deletionErrorCode } from './errorCode';

describe('deletionErrorCode', () => {
  it('reads the code from the BE error details', () => {
    const err = new ApiError('Forbidden', 403, {
      details: { code: 'REAUTH_REQUIRED' },
    });
    expect(deletionErrorCode(err)).toBe('REAUTH_REQUIRED');
  });

  it('falls back to generic for unknown codes and shapes', () => {
    expect(
      deletionErrorCode(new ApiError('x', 400, { details: { code: 'NOPE' } })),
    ).toBe('generic');
    expect(deletionErrorCode(new ApiError('x', 500, null))).toBe('generic');
    expect(deletionErrorCode(new ApiError('x', 500, { details: 1 }))).toBe(
      'generic',
    );
    expect(deletionErrorCode(new Error('network'))).toBe('generic');
  });
});
