import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

const mockCreateReport = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockBlockAsync = jest.fn<(id: string) => Promise<void>>();

jest.mock('../api', () => ({
  moderationApi: {
    createReport: (...args: unknown[]) => mockCreateReport(...args),
  },
}));
jest.mock('../hooks/useModeration', () => ({
  useModerationAuth: () => ({ accessToken: 'tok', refreshTokens: jest.fn() }),
  useBlockedUsers: () => ({ block: { mutateAsync: mockBlockAsync } }),
}));
jest.mock('@/lib/i18n', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('@/hooks/useColorScheme', () => ({
  useColorScheme: () => ({ colorScheme: 'dark', isDarkLike: true }),
}));

// eslint-disable-next-line import/first
import { ReportSheet } from '../ui/ReportSheet';
// eslint-disable-next-line import/first
import { ModerationApiError } from '../lib/reportErrors';

const target = {
  targetType: 'chat_message' as const,
  targetId: 'm1',
  subjectName: 'Ann',
  preview: 'hello',
  blockUserId: 'u2',
};

describe('ReportSheet', () => {
  beforeEach(() => {
    mockCreateReport.mockReset();
    mockBlockAsync.mockReset();
    mockBlockAsync.mockResolvedValue(undefined);
  });

  it('requires a reason before sending', () => {
    const { getByTestId } = render(
      <ReportSheet target={target} onClose={jest.fn()} />,
    );
    fireEvent.press(getByTestId('report-submit'));
    expect(getByTestId('report-reason-error')).toBeTruthy();
    expect(mockCreateReport).not.toHaveBeenCalled();
  });

  it('sends the report and blocks when asked', async () => {
    mockCreateReport.mockResolvedValue({
      id: 'r1',
      reference: 'REP-1',
      duplicate: false,
    });
    const { getByTestId } = render(
      <ReportSheet target={target} onClose={jest.fn()} />,
    );
    fireEvent.press(getByTestId('report-reason-harassment'));
    fireEvent(getByTestId('report-also-block'), 'valueChange', true);
    fireEvent.press(getByTestId('report-submit'));
    await waitFor(() => expect(getByTestId('report-success')).toBeTruthy());
    expect(mockCreateReport).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        targetType: 'chat_message',
        targetId: 'm1',
        reason: 'harassment',
      }),
    );
    expect(mockBlockAsync).toHaveBeenCalledWith('u2');
  });

  it('shows the rate-limit message on 429', async () => {
    mockCreateReport.mockRejectedValue(new ModerationApiError(429));
    const { getByTestId, getByText } = render(
      <ReportSheet target={target} onClose={jest.fn()} />,
    );
    fireEvent.press(getByTestId('report-reason-spam'));
    fireEvent.press(getByTestId('report-submit'));
    await waitFor(() => expect(getByTestId('report-error')).toBeTruthy());
    expect(getByText('moderation.report.limit')).toBeTruthy();
  });
});
