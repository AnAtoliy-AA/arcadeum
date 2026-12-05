import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ApiError } from '@/shared/lib/api-client';
import { translate } from './testUtils';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: translate }),
}));

vi.mock('@/entities/session/model/useSessionTokens', () => ({
  useSessionTokens: () => ({
    snapshot: { accessToken: 'tok', userId: 'me' },
    hydrated: true,
  }),
}));

const api = vi.hoisted(() => ({
  createReport: vi.fn(),
  blockUser: vi.fn(),
}));
vi.mock('../api', () => ({ moderationApi: api }));

import { ReportDialog } from '../ui/ReportDialog';
import { useModerationStore } from '../store/moderationStore';

const target = {
  targetType: 'room_message' as const,
  targetId: 'm1',
  subjectName: 'Bob',
  preview: 'rude words',
  blockUserId: 'bob',
};

function pickReason(label: string) {
  fireEvent.click(screen.getByTestId('report-reason'));
  fireEvent.click(screen.getByText(label));
}

describe('ReportDialog', () => {
  beforeEach(() => {
    useModerationStore.getState().reset();
    api.createReport.mockReset();
    api.blockUser.mockReset();
  });
  afterEach(() => useModerationStore.getState().reset());

  it('renders nothing until a report is opened', () => {
    const { container } = render(<ReportDialog roomId="r1" />);
    expect(container.firstChild).toBeNull();
  });

  it('requires a reason before sending', async () => {
    useModerationStore.getState().openReport(target);
    render(<ReportDialog roomId="r1" />);
    expect(screen.getByText('rude words')).toBeTruthy();
    fireEvent.click(screen.getByTestId('report-submit'));
    expect(await screen.findByText('Choose a reason.')).toBeTruthy();
    expect(api.createReport).not.toHaveBeenCalled();
  });

  it('sends the report with the room id and optionally blocks', async () => {
    api.createReport.mockResolvedValue({
      id: '1',
      reference: 'R-ABCD2345',
      duplicate: false,
    });
    api.blockUser.mockResolvedValue(undefined);
    useModerationStore.getState().openReport(target);
    render(<ReportDialog roomId="r1" />);

    pickReason('Harassment or bullying');
    fireEvent.change(screen.getByTestId('report-details'), {
      target: { value: 'again and again' },
    });
    fireEvent.click(screen.getByTestId('report-also-block'));
    fireEvent.click(screen.getByTestId('report-submit'));

    await screen.findByTestId('report-success');
    expect(api.createReport).toHaveBeenCalledWith(
      {
        targetType: 'room_message',
        targetId: 'm1',
        roomId: 'r1',
        reason: 'harassment',
        details: 'again and again',
      },
      { token: 'tok' },
    );
    expect(api.blockUser).toHaveBeenCalledWith('bob', { token: 'tok' });
    expect(useModerationStore.getState().blockedIds).toContain('bob');
    expect(screen.getByTestId('report-success').textContent).toContain(
      'R-ABCD2345',
    );
  });

  it('shows the daily limit message on 429', async () => {
    api.createReport.mockRejectedValue(new ApiError('limit', 429));
    useModerationStore.getState().openReport(target);
    render(<ReportDialog />);
    pickReason('Spam or advertising');
    fireEvent.click(screen.getByTestId('report-submit'));
    await waitFor(() =>
      expect(screen.getByTestId('report-error').textContent).toContain(
        'many reports today',
      ),
    );
    expect(api.blockUser).not.toHaveBeenCalled();
  });
});
