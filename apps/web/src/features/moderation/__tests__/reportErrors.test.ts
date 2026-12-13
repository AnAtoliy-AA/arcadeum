import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/lib/api-client';
import { classifyReportError, parseChatRestriction } from '../lib/reportErrors';

describe('classifyReportError', () => {
  it('maps 429 to the daily limit', () => {
    expect(classifyReportError(new ApiError('x', 429))).toBe('limit');
    expect(classifyReportError(new ApiError('x', 500))).toBe('generic');
    expect(classifyReportError(new Error('x'))).toBe('generic');
  });
});

describe('parseChatRestriction', () => {
  it('reads the flat WsException payload', () => {
    expect(
      parseChatRestriction({
        message: 'chat_restricted',
        reason: 'muted',
        mutedUntil: '2026-12-01T00:00:00.000Z',
      }),
    ).toEqual({ reason: 'muted', mutedUntil: '2026-12-01T00:00:00.000Z' });
  });

  it('reads the nested payload and the room rejection event', () => {
    expect(
      parseChatRestriction({
        status: 'error',
        message: { message: 'chat_restricted', reason: 'filtered' },
      }),
    ).toEqual({ reason: 'filtered', mutedUntil: null });
    expect(
      parseChatRestriction({
        roomId: 'r1',
        message: 'chat_restricted',
        reason: 'blocked',
        mutedUntil: null,
      }),
    ).toEqual({ reason: 'blocked', mutedUntil: null });
  });

  it('ignores unrelated errors', () => {
    expect(parseChatRestriction({ message: 'Rate limit exceeded' })).toBeNull();
    expect(parseChatRestriction(null)).toBeNull();
    expect(
      parseChatRestriction({ message: 'chat_restricted', reason: 'x' }),
    ).toBeNull();
  });
});
