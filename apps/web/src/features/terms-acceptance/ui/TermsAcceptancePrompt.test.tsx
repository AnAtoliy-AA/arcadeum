import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const fetchTermsAcceptance = vi.fn();
const acceptCurrentTerms = vi.fn();
vi.mock('../api', async (orig) => ({
  ...(await orig<typeof import('../api')>()),
  fetchTermsAcceptance: () => fetchTermsAcceptance(),
  acceptCurrentTerms: (s: string) => acceptCurrentTerms(s),
}));

const session = { accessToken: 'tok' as string | null, userId: 'u1' };
vi.mock('@/entities/session/store/sessionStore', () => {
  const useSessionStore = (sel: (s: { snapshot: typeof session }) => unknown) =>
    sel({ snapshot: session });
  useSessionStore.getState = () => ({
    snapshot: session,
    clearTokens: vi.fn(),
  });
  return { useSessionStore };
});
vi.mock('@/shared/config/useRoutes', () => ({
  useRoutes: () => ({ terms: '/en/terms', privacy: '/en/privacy' }),
}));

import { TermsAcceptancePrompt } from './TermsAcceptancePrompt';
import { CURRENT_TERMS_VERSION } from '@/shared/legal/documents';

describe('TermsAcceptancePrompt', () => {
  beforeEach(() => {
    session.accessToken = 'tok';
    fetchTermsAcceptance.mockReset();
    acceptCurrentTerms.mockReset();
  });

  it('stays hidden for signed-out users', () => {
    session.accessToken = null;
    render(<TermsAcceptancePrompt />);
    expect(fetchTermsAcceptance).not.toHaveBeenCalled();
    expect(screen.queryByTestId('terms-acceptance-prompt')).toBeNull();
  });

  it('stays hidden when the current version is accepted', async () => {
    fetchTermsAcceptance.mockResolvedValue({
      version: CURRENT_TERMS_VERSION,
      acceptedAt: 'x',
    });
    render(<TermsAcceptancePrompt />);
    await waitFor(() => expect(fetchTermsAcceptance).toHaveBeenCalled());
    expect(screen.queryByTestId('terms-acceptance-prompt')).toBeNull();
  });

  it('fails open when the check errors', async () => {
    fetchTermsAcceptance.mockRejectedValue(new Error('down'));
    render(<TermsAcceptancePrompt />);
    await waitFor(() => expect(fetchTermsAcceptance).toHaveBeenCalled());
    expect(screen.queryByTestId('terms-acceptance-prompt')).toBeNull();
  });

  it('asks to accept updated Terms and records acceptance', async () => {
    fetchTermsAcceptance.mockResolvedValue({
      version: '2020-01-01',
      acceptedAt: 'x',
    });
    acceptCurrentTerms.mockResolvedValue({
      version: CURRENT_TERMS_VERSION,
      acceptedAt: 'y',
    });
    render(<TermsAcceptancePrompt />);
    expect(await screen.findByText('We updated our Terms')).toBeInTheDocument();
    const accept = screen.getByTestId('terms-acceptance-accept');
    expect(accept).toBeDisabled();
    const hint = screen.getByTestId('terms-acceptance-hint');
    expect(accept.getAttribute('aria-describedby')).toBe(hint.id);
    fireEvent.click(screen.getByTestId('terms-acceptance-checkbox'));
    expect(accept).not.toBeDisabled();
    expect(screen.queryByTestId('terms-acceptance-hint')).toBeNull();
    fireEvent.click(accept);
    await waitFor(() =>
      expect(screen.queryByTestId('terms-acceptance-prompt')).toBeNull(),
    );
    expect(acceptCurrentTerms).toHaveBeenCalledWith('prompt');
  });

  it('shows an error and stays open when saving fails', async () => {
    fetchTermsAcceptance.mockResolvedValue({ version: null, acceptedAt: null });
    acceptCurrentTerms.mockRejectedValue(new Error('nope'));
    render(<TermsAcceptancePrompt />);
    expect(
      await screen.findByText('Please review our Terms'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('terms-acceptance-checkbox'));
    fireEvent.click(screen.getByTestId('terms-acceptance-accept'));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByTestId('terms-acceptance-prompt')).toBeInTheDocument();
  });
});
