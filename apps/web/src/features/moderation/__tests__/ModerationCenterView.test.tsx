import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translate } from './testUtils';
import type { Decision, MyReport } from '../types';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: translate }),
}));
vi.mock('next/navigation', () => ({
  useParams: () => ({ locale: 'en' }),
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

const session = vi.hoisted(() => ({
  value: { snapshot: { accessToken: 'tok', userId: 'me' }, hydrated: true },
}));
vi.mock('@/entities/session/model/useSessionTokens', () => ({
  useSessionTokens: () => session.value,
}));

const api = vi.hoisted(() => ({
  listMyReports: vi.fn(),
  listMyDecisions: vi.fn(),
  appeal: vi.fn(),
}));
vi.mock('../api', () => ({ moderationApi: api }));

import { ModerationCenterView } from '../ui/ModerationCenterView';

const report: MyReport = {
  id: 'r1',
  reference: 'R-AAAA2222',
  targetType: 'room_message',
  reason: 'spam',
  status: 'actioned',
  outcome: 'action_taken',
  createdAt: '2026-11-01T00:00:00.000Z',
  resolvedAt: '2026-11-02T00:00:00.000Z',
};

const decision: Decision = {
  id: 'd1',
  action: 'mute',
  ground: 'terms_violation',
  groundReference: 'Terms 5.2',
  statement: 'Repeated insults in game chat.',
  automated: false,
  contentSnapshot: 'insult',
  until: '2026-12-01T00:00:00.000Z',
  active: true,
  createdAt: '2026-11-01T00:00:00.000Z',
  appealStatus: 'none',
  appealText: null,
  appealResolutionNote: null,
  appealDeadline: '2099-01-01T00:00:00.000Z',
};

describe('ModerationCenterView', () => {
  beforeEach(() => {
    session.value = {
      snapshot: { accessToken: 'tok', userId: 'me' },
      hydrated: true,
    };
    api.listMyReports.mockReset();
    api.listMyDecisions.mockReset();
    api.appeal.mockReset();
  });

  it('shows empty states', async () => {
    api.listMyReports.mockResolvedValue([]);
    api.listMyDecisions.mockResolvedValue([]);
    render(<ModerationCenterView />);
    expect(
      await screen.findByText('You have not reported anything yet.'),
    ).toBeTruthy();
    expect(
      screen.getByText('There are no moderation decisions about your account.'),
    ).toBeTruthy();
  });

  it('shows an error state with retry', async () => {
    api.listMyReports.mockRejectedValue(new Error('down'));
    api.listMyDecisions.mockResolvedValue([]);
    render(<ModerationCenterView />);
    expect(await screen.findByText(/Could not load this section/)).toBeTruthy();
    api.listMyReports.mockResolvedValue([report]);
    fireEvent.click(screen.getAllByText('Try again')[0]);
    expect(await screen.findByText('Action taken')).toBeTruthy();
  });

  it('renders the statement of reasons and sends an appeal', async () => {
    api.listMyReports.mockResolvedValue([report]);
    api.listMyDecisions.mockResolvedValue([decision]);
    api.appeal.mockResolvedValue({ ...decision, appealStatus: 'pending' });
    render(<ModerationCenterView />);

    expect(
      await screen.findByText('Repeated insults in game chat.'),
    ).toBeTruthy();
    expect(screen.getByText('Terms 5.2')).toBeTruthy();
    expect(screen.getByText('No, a person reviewed this')).toBeTruthy();

    fireEvent.change(screen.getByTestId('appeal-text'), {
      target: { value: 'It was a joke between friends.' },
    });
    fireEvent.click(screen.getByTestId('appeal-submit'));
    await waitFor(() => expect(screen.getByTestId('appeal-sent')).toBeTruthy());
    expect(api.appeal).toHaveBeenCalledWith(
      'd1',
      'It was a joke between friends.',
      { token: 'tok' },
    );
    expect(screen.getByText('Appeal under review')).toBeTruthy();
  });

  it('asks guests to sign in', () => {
    session.value = {
      snapshot: { accessToken: '', userId: '' },
      hydrated: true,
    };
    render(<ModerationCenterView />);
    expect(
      screen.getByText('Sign in to see your reports and moderation decisions.'),
    ).toBeTruthy();
    expect(api.listMyReports).not.toHaveBeenCalled();
  });

  it('shows the restricted notice, the reasons and the appeal for a banned account', async () => {
    api.listMyReports.mockResolvedValue([]);
    api.listMyDecisions.mockResolvedValue([decision]);
    render(<ModerationCenterView restricted />);
    expect(await screen.findByTestId('restricted-banner')).toBeTruthy();
    expect(screen.getByText('Terms 5.2', { exact: false })).toBeTruthy();
  });

  it('does not show the restricted notice to other accounts', async () => {
    api.listMyReports.mockResolvedValue([]);
    api.listMyDecisions.mockResolvedValue([]);
    render(<ModerationCenterView />);
    await waitFor(() => expect(api.listMyDecisions).toHaveBeenCalled());
    expect(screen.queryByTestId('restricted-banner')).toBeNull();
  });
});
