import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

const mockFetchAgeStatus = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockDeclareAge = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockClearTokens = jest.fn(() => Promise.resolve());

jest.mock('../api/ageApi', () => ({
  fetchAgeStatus: (...args: unknown[]) => mockFetchAgeStatus(...args),
  declareAge: (...args: unknown[]) => mockDeclareAge(...args),
}));
jest.mock('@/lib/i18n', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('@/hooks/useColorScheme', () => ({
  useColorScheme: () => ({ colorScheme: 'dark', isDarkLike: true }),
}));
jest.mock('@/stores/sessionTokens', () => ({
  useSessionTokens: () => ({
    tokens: { accessToken: 'tok', userId: 'u1' },
    refreshTokens: jest.fn(),
    clearTokens: mockClearTokens,
  }),
}));

// eslint-disable-next-line import/first
import { AgePromptHost } from '../ui/AgePromptHost';

const status = (band: string, declared: boolean) => ({
  mode: 'adults_only',
  declared,
  band,
  minimumAge: 18,
  capabilities: {},
  chatScope: 'friends',
});

describe('AgePromptHost (mobile)', () => {
  beforeEach(() => {
    mockFetchAgeStatus.mockReset();
    mockDeclareAge.mockReset();
  });

  it('shows nothing for declared adults', async () => {
    mockFetchAgeStatus.mockResolvedValue(status('adult', true));
    const { queryByTestId } = render(<AgePromptHost />);
    await waitFor(() => expect(mockFetchAgeStatus).toHaveBeenCalled());
    expect(queryByTestId('age-prompt-submit')).toBeNull();
  });

  it('asks undeclared users and submits month and year', async () => {
    mockFetchAgeStatus.mockResolvedValue(status('undeclared', false));
    mockDeclareAge.mockResolvedValue(status('adult', true));
    const { findByTestId, getByTestId, queryByTestId } = render(
      <AgePromptHost />,
    );
    fireEvent.press(await findByTestId('age-prompt-submit'));
    expect(getByTestId('age-prompt-error')).toBeTruthy();
    expect(mockDeclareAge).not.toHaveBeenCalled();

    fireEvent.press(getByTestId('age-prompt-month-4'));
    fireEvent.changeText(getByTestId('age-prompt-year'), '1990');
    fireEvent.press(getByTestId('age-prompt-submit'));
    await waitFor(() =>
      expect(mockDeclareAge).toHaveBeenCalledWith(expect.anything(), {
        birthYear: 1990,
        birthMonth: 4,
      }),
    );
    await waitFor(() => expect(queryByTestId('age-prompt-submit')).toBeNull());
  });

  it('locked accounts can only sign out', async () => {
    mockFetchAgeStatus.mockResolvedValue(status('under_minimum', true));
    const { findByTestId, queryByTestId } = render(<AgePromptHost />);
    fireEvent.press(await findByTestId('age-prompt-sign-out'));
    expect(queryByTestId('age-prompt-submit')).toBeNull();
    expect(mockClearTokens).toHaveBeenCalled();
  });
});
