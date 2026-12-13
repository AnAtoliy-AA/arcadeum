import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { en } from '@/shared/i18n/messages/privacy/en';

const { api, params } = vi.hoisted(() => ({
  api: { unsubscribe: vi.fn() },
  params: { token: 'signed.token' as string | null },
}));

vi.mock('../api/privacyDataApi', () => ({ marketingApi: api }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => ({
    get: (k: string) => (k === 'token' ? params.token : null),
  }),
}));
vi.mock('@/shared/i18n', () => ({
  useLanguage: () => ({ locale: 'en', messages: {} }),
}));
vi.mock('@/shared/config/useRoutes', () => ({
  useRoutes: () => ({ settings: '/en/settings' }),
}));

import { UnsubscribePanel } from './UnsubscribePanel';

beforeEach(() => {
  vi.clearAllMocks();
  params.token = 'signed.token';
});

describe('UnsubscribePanel', () => {
  it('unsubscribes with the token from the link', async () => {
    api.unsubscribe.mockResolvedValue(undefined);
    render(<UnsubscribePanel />);
    expect(await screen.findByTestId('unsubscribe-done')).toHaveTextContent(
      en.unsubscribe.doneTitle,
    );
    expect(api.unsubscribe).toHaveBeenCalledWith('signed.token');
  });

  it('explains an invalid link', async () => {
    api.unsubscribe.mockRejectedValue(new Error('400'));
    render(<UnsubscribePanel />);
    expect(
      await screen.findByTestId('unsubscribe-invalid'),
    ).toBeInTheDocument();
  });

  it('handles a link without a token', () => {
    params.token = null;
    render(<UnsubscribePanel />);
    expect(screen.getByTestId('unsubscribe-missing')).toBeInTheDocument();
    expect(api.unsubscribe).not.toHaveBeenCalled();
  });
});
