import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ApiError } from '@/shared/lib/api-client';
import { en } from '@/shared/i18n/messages/privacy/en';

vi.mock('@/shared/i18n', async () => {
  const actual = await vi.importActual<
    typeof import('@/shared/i18n/interpolate')
  >('@/shared/i18n/interpolate');
  return {
    formatMessage: actual.formatMessage,
    useLanguage: () => ({ locale: 'en', messages: {} }),
  };
});

const { session, push, signOut, api } = vi.hoisted(() => ({
  session: {
    snapshot: {
      accessToken: 'tok' as string | null,
      username: 'alice' as string | null,
    },
    hydrated: true,
  },
  push: vi.fn(),
  signOut: vi.fn(),
  api: { getStatus: vi.fn(), request: vi.fn(), cancel: vi.fn() },
}));
vi.mock('@/entities/session/model/useSessionTokens', () => ({
  useSessionTokens: () => session,
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/shared/config/useRoutes', () => ({
  useRoutes: () => ({
    home: '/en',
    auth: '/en/auth',
    settings: '/en/settings',
    privacy: '/en/privacy',
  }),
}));

vi.mock('../lib/signOut', () => ({ signOutLocally: () => signOut() }));

vi.mock('../api/accountDeletionApi', () => ({ accountDeletionApi: api }));

import { AccountDeletionPanel } from './AccountDeletionPanel';

const none = {
  status: 'none' as const,
  requestedAt: null,
  scheduledFor: null,
  graceDays: 14,
};
const pending = {
  status: 'pending' as const,
  requestedAt: '2026-11-01T00:00:00.000Z',
  scheduledFor: '2026-11-15T00:00:00.000Z',
  graceDays: 14,
};

beforeEach(() => {
  vi.clearAllMocks();
  signOut.mockResolvedValue(undefined);
  session.snapshot.accessToken = 'tok';
});

describe('AccountDeletionPanel', () => {
  it('explains what is deleted and kept, and asks signed-out visitors to sign in', () => {
    session.snapshot.accessToken = null;
    render(<AccountDeletionPanel />);
    expect(screen.getByText(en.deletePage.deletedTitle)).toBeInTheDocument();
    expect(screen.getByText(en.deletePage.keptItems[0])).toBeInTheDocument();
    expect(screen.getByTestId('account-deletion-signin')).toBeInTheDocument();
    expect(api.getStatus).not.toHaveBeenCalled();
  });

  it('shows an error state with retry when the status fails to load', async () => {
    api.getStatus.mockRejectedValueOnce(new Error('down'));
    api.getStatus.mockResolvedValueOnce(none);
    render(<AccountDeletionPanel />);
    fireEvent.click(await screen.findByText(en.deletePage.retry));
    expect(
      await screen.findByTestId('account-deletion-form'),
    ).toBeInTheDocument();
  });

  it('enables submit only after the username is typed, then schedules deletion', async () => {
    api.getStatus.mockResolvedValue(none);
    api.request.mockResolvedValue(pending);
    render(<AccountDeletionPanel />);
    const submit = await screen.findByTestId('account-deletion-submit');
    expect(submit).toBeDisabled();

    fireEvent.change(screen.getByTestId('account-deletion-confirm'), {
      target: { value: 'ALICE' },
    });
    fireEvent.change(screen.getByTestId('account-deletion-password'), {
      target: { value: 'pw' },
    });
    expect(submit).toBeEnabled();
    fireEvent.click(submit);

    await waitFor(() =>
      expect(api.request).toHaveBeenCalledWith(
        { confirmation: 'ALICE', password: 'pw' },
        'tok',
      ),
    );
    expect(
      await screen.findByTestId('account-deletion-pending'),
    ).toBeInTheDocument();
    expect(signOut).not.toHaveBeenCalled();
  });

  it('offers to sign in again when re-authentication is required', async () => {
    api.getStatus.mockResolvedValue(none);
    api.request.mockRejectedValue(
      new ApiError('Forbidden', 403, { details: { code: 'REAUTH_REQUIRED' } }),
    );
    render(<AccountDeletionPanel />);
    fireEvent.change(await screen.findByTestId('account-deletion-confirm'), {
      target: { value: 'alice' },
    });
    fireEvent.click(screen.getByTestId('account-deletion-submit'));
    expect(
      await screen.findByTestId('account-deletion-error'),
    ).toHaveTextContent(en.deletePage.errors.REAUTH_REQUIRED);
    fireEvent.click(screen.getByTestId('account-deletion-reauth'));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/en/auth'));
    expect(signOut).toHaveBeenCalled();
  });

  it('signs out and confirms when the account is erased immediately', async () => {
    api.getStatus.mockResolvedValue({ ...none, graceDays: 0 });
    api.request.mockResolvedValue({ ...none, graceDays: 0 });
    render(<AccountDeletionPanel />);
    fireEvent.change(await screen.findByTestId('account-deletion-confirm'), {
      target: { value: 'alice' },
    });
    fireEvent.click(screen.getByTestId('account-deletion-submit'));
    expect(
      await screen.findByTestId('account-deletion-done'),
    ).toBeInTheDocument();
    expect(signOut).toHaveBeenCalled();
  });

  it('lets the user cancel a pending deletion', async () => {
    api.getStatus.mockResolvedValue(pending);
    api.cancel.mockResolvedValue(none);
    render(<AccountDeletionPanel />);
    fireEvent.click(await screen.findByTestId('account-deletion-cancel'));
    await waitFor(() => expect(api.cancel).toHaveBeenCalledWith('tok'));
    expect(
      await screen.findByTestId('account-deletion-form'),
    ).toBeInTheDocument();
  });
});
