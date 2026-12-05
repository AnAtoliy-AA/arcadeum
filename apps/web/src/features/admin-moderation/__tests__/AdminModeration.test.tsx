import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translate } from '@/features/moderation/__tests__/testUtils';
import type { AdminReport, AdminReportsPage } from '../server/moderation.types';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: translate }),
}));

const actions = vi.hoisted(() => ({
  listReportsAction: vi.fn(),
  getReportAction: vi.fn(),
  getAuditAction: vi.fn(),
  actOnReportAction: vi.fn(),
  addNoteAction: vi.fn(),
  listAppealsAction: vi.fn(),
  resolveAppealAction: vi.fn(),
  getSettingsAction: vi.fn(),
  saveSettingsAction: vi.fn(),
}));
vi.mock('../server/moderation.actions', () => actions);

import { AdminModerationView } from '../ui/AdminModerationView';
import { validateAction } from '../ui/ActionForm';
import { parseWordList } from '../ui/FilterSettingsPanel';

const report: AdminReport = {
  id: 'rep1',
  reference: 'R-ABCD2345',
  reporterId: 'u1',
  reporterName: 'Alice',
  targetType: 'room_message',
  targetId: 'm1',
  targetUserId: 'u2',
  targetUserName: 'Bob',
  roomId: 'room1',
  chatId: null,
  reason: 'harassment',
  details: 'keeps insulting',
  snapshot: { content: 'you are bad', capturedAt: '2026-11-01T00:00:00.000Z' },
  notice: null,
  status: 'open',
  resolution: null,
  notes: [],
  createdAt: '2026-11-01T00:00:00.000Z',
  relatedOpenCount: 2,
};

const page: AdminReportsPage = {
  items: [report],
  total: 1,
  page: 1,
  limit: 25,
  counts: { open: 1, actioned: 0, dismissed: 0 },
};

describe('validateAction', () => {
  it('requires a statement for sanctions and a duration for mutes', () => {
    expect(validateAction({ action: 'dismiss' }, false)).toBeNull();
    expect(validateAction({ action: 'warn' }, false)).toBe(
      'admin.action.statementRequired',
    );
    expect(validateAction({ action: 'mute', statement: 'x' }, false)).toBe(
      'admin.action.durationRequired',
    );
    expect(validateAction({ action: 'ban', statement: 'x' }, true)).toBe(
      'admin.action.errors.validation',
    );
    expect(
      validateAction(
        { action: 'mute', statement: 'x', durationHours: 2 },
        false,
      ),
    ).toBeNull();
  });
});

describe('parseWordList', () => {
  it('splits, trims, lowercases and de-duplicates', () => {
    expect(parseWordList(' Noob\nnoob, scrub*\n\n')).toEqual([
      'noob',
      'scrub*',
    ]);
  });
});

describe('AdminModerationView', () => {
  beforeEach(() => {
    Object.values(actions).forEach((fn) => fn.mockReset());
    actions.getReportAction.mockResolvedValue({ ok: true, data: report });
    actions.getAuditAction.mockResolvedValue({ ok: true, data: [] });
  });

  it('lists reports and opens the detail with captured content', async () => {
    render(<AdminModerationView initialReports={page} />);
    expect(screen.getByText(/Reported by Alice/)).toBeTruthy();
    fireEvent.click(screen.getByTestId('moderation-queue-item'));
    expect(
      (await screen.findByTestId('moderation-snapshot')).textContent,
    ).toContain('you are bad');
    expect(
      screen.getByText('2 other open reports against this user'),
    ).toBeTruthy();
  });

  it('dismisses a report', async () => {
    actions.actOnReportAction.mockResolvedValue({
      ok: true,
      data: { ...report, status: 'dismissed' },
    });
    actions.listReportsAction.mockResolvedValue({ ok: true, data: page });
    render(<AdminModerationView initialReports={page} />);
    fireEvent.click(screen.getByTestId('moderation-queue-item'));
    fireEvent.click(await screen.findByTestId('moderation-action-submit'));
    await waitFor(() =>
      expect(actions.actOnReportAction).toHaveBeenCalledWith('rep1', {
        action: 'dismiss',
      }),
    );
  });

  it('blocks a sanction without a statement', async () => {
    render(<AdminModerationView initialReports={page} />);
    fireEvent.click(screen.getByTestId('moderation-queue-item'));
    fireEvent.click(await screen.findByTestId('moderation-action-select'));
    fireEvent.click(screen.getByText('Warn'));
    fireEvent.click(screen.getByTestId('moderation-action-submit'));
    expect(
      (await screen.findByTestId('moderation-action-feedback')).textContent,
    ).toContain('Write a statement of reasons.');
    expect(actions.actOnReportAction).not.toHaveBeenCalled();
  });

  it('shows an error state with retry when the queue fails', async () => {
    actions.listReportsAction
      .mockResolvedValueOnce({ ok: false, error: 'generic' })
      .mockResolvedValueOnce({ ok: true, data: page });
    render(<AdminModerationView initialReports={null} />);
    expect(await screen.findByText('Could not load reports.')).toBeTruthy();
    fireEvent.click(screen.getByText('Try again'));
    expect(await screen.findByTestId('moderation-queue')).toBeTruthy();
  });

  it('resolves an appeal', async () => {
    actions.listAppealsAction.mockResolvedValue({
      ok: true,
      data: [
        {
          id: 'd1',
          action: 'mute',
          ground: 'terms_violation',
          groundReference: '',
          statement: 'Insults',
          automated: false,
          contentSnapshot: null,
          until: null,
          active: true,
          createdAt: '2026-11-01T00:00:00.000Z',
          appealStatus: 'pending',
          appealText: 'It was a joke',
          appealResolutionNote: null,
          appealDeadline: '2099-01-01T00:00:00.000Z',
          userId: 'u2',
          userName: 'Bob',
          moderatorId: 'admin',
          reportId: 'rep1',
        },
      ],
    });
    actions.resolveAppealAction.mockResolvedValue({ ok: true, data: {} });
    render(<AdminModerationView initialReports={page} />);
    fireEvent.click(screen.getByTestId('moderation-tab-appeals'));
    expect(await screen.findByText('It was a joke')).toBeTruthy();
    fireEvent.change(screen.getByTestId('moderation-appeal-note'), {
      target: { value: 'Reviewed, lifting the mute.' },
    });
    fireEvent.click(screen.getByTestId('moderation-appeal-reverse'));
    await waitFor(() =>
      expect(actions.resolveAppealAction).toHaveBeenCalledWith(
        'd1',
        'reversed',
        'Reviewed, lifting the mute.',
      ),
    );
    expect(await screen.findByText('No pending appeals.')).toBeTruthy();
  });

  it('saves chat filter settings', async () => {
    const settings = {
      chatFilterMode: 'mask' as const,
      blockedWords: [],
      allowedWords: [],
      maxReportsPerDay: 20,
      builtInWordCount: 50,
    };
    actions.getSettingsAction.mockResolvedValue({ ok: true, data: settings });
    actions.saveSettingsAction.mockResolvedValue({ ok: true, data: settings });
    render(<AdminModerationView initialReports={page} />);
    fireEvent.click(screen.getByTestId('moderation-tab-settings'));
    fireEvent.change(await screen.findByTestId('moderation-blocked-words'), {
      target: { value: 'noob\nscrub' },
    });
    fireEvent.click(screen.getByTestId('moderation-settings-save'));
    await waitFor(() =>
      expect(actions.saveSettingsAction).toHaveBeenCalledWith({
        chatFilterMode: 'mask',
        blockedWords: ['noob', 'scrub'],
        allowedWords: [],
        maxReportsPerDay: 20,
      }),
    );
    expect(await screen.findByText('Settings saved.')).toBeTruthy();
  });
});
