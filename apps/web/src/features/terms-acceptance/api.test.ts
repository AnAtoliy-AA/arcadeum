import { describe, it, expect, vi, beforeEach } from 'vitest';

const fetchMock = vi.fn();
vi.mock('@/shared/lib/api-client', () => ({
  apiClient: { fetch: (...args: unknown[]) => fetchMock(...args) },
}));

import {
  acceptCurrentTerms,
  beginSignupAcceptance,
  fetchTermsAcceptance,
  needsTermsAcceptance,
} from './api';
import { CURRENT_TERMS_VERSION } from '@/shared/legal/documents';

describe('needsTermsAcceptance', () => {
  it('does not prompt before the check has loaded', () => {
    expect(needsTermsAcceptance(null)).toBe(false);
  });

  it('prompts when the user never accepted versioned Terms', () => {
    expect(needsTermsAcceptance({ version: null, acceptedAt: null })).toBe(
      true,
    );
  });

  it('prompts when an older version was accepted', () => {
    expect(
      needsTermsAcceptance(
        { version: '2026-01-01', acceptedAt: 'x' },
        '2026-12-01',
      ),
    ).toBe(true);
  });

  it('does not prompt for the current version', () => {
    expect(
      needsTermsAcceptance({ version: CURRENT_TERMS_VERSION, acceptedAt: 'x' }),
    ).toBe(false);
  });
});

describe('terms acceptance api', () => {
  beforeEach(() => fetchMock.mockReset());

  it('posts the current version with its source', async () => {
    fetchMock.mockResolvedValue({ version: CURRENT_TERMS_VERSION });
    await acceptCurrentTerms('prompt');
    expect(fetchMock).toHaveBeenCalledWith('/legal/terms-acceptance', {
      method: 'POST',
      data: { version: CURRENT_TERMS_VERSION, source: 'prompt' },
    });
  });

  it('waits for a pending sign-up acceptance before checking', async () => {
    const calls: string[] = [];
    fetchMock.mockImplementation(
      (_path: string, opts?: { method?: string }) => {
        calls.push(opts?.method ?? 'GET');
        return Promise.resolve({
          version: CURRENT_TERMS_VERSION,
          acceptedAt: 'x',
        });
      },
    );
    const finish = beginSignupAcceptance();
    const check = fetchTermsAcceptance();
    finish(true);
    await check;
    expect(calls).toEqual(['POST', 'GET']);
  });

  it('does not record acceptance when sign-up failed', async () => {
    fetchMock.mockResolvedValue({ version: null, acceptedAt: null });
    const finish = beginSignupAcceptance();
    finish(false);
    await fetchTermsAcceptance();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1]).toEqual({ cache: 'no-store' });
  });
});
