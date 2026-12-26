import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { render, fireEvent } from '@testing-library/react-native';
import { Linking } from 'react-native';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/lib/i18n', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('@/lib/privacyLinks', () => ({
  getSafetyLinks: () => ({
    reportContent: 'https://arcadeum.test/report-content',
    moderationCenter: 'https://arcadeum.test/moderation',
    dsa: 'https://arcadeum.test/dsa',
    terms: 'https://arcadeum.test/terms',
    privacy: 'https://arcadeum.test/privacy',
    cookies: 'https://arcadeum.test/cookies',
    legalNotice: 'https://arcadeum.test/legal-notice',
  }),
}));

// eslint-disable-next-line import/first
import { SafetySection } from '../SafetySection';

describe('SafetySection', () => {
  it('opens the report-content page and the in-app licences screen', () => {
    const openURL = jest
      .spyOn(Linking, 'openURL')
      .mockResolvedValue(true as never);
    const { getByTestId, queryByTestId } = render(
      <SafetySection isAuthenticated={false} />,
    );
    fireEvent.press(getByTestId('settings-safety-reportContent'));
    expect(openURL).toHaveBeenCalledWith(
      'https://arcadeum.test/report-content',
    );
    fireEvent.press(getByTestId('settings-safety-terms'));
    expect(openURL).toHaveBeenCalledWith('https://arcadeum.test/terms');
    expect(queryByTestId('settings-safety-moderationCenter')).toBeNull();
    fireEvent.press(getByTestId('settings-safety-licenses'));
    expect(mockPush).toHaveBeenCalledWith('/licenses');
  });

  it('shows the moderation centre link when signed in', () => {
    const { getByTestId } = render(<SafetySection isAuthenticated />);
    expect(getByTestId('settings-safety-moderationCenter')).toBeTruthy();
  });
});
