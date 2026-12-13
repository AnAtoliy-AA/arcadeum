import React from 'react';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { render, fireEvent } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { PrivacySection } from '../PrivacySection';

jest.mock('@/lib/i18n', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('@/lib/privacyLinks', () => ({
  getPrivacyLinks: () => ({
    policy: 'https://arcadeum.test/privacy',
    manage: 'https://arcadeum.test/settings#privacy',
    deleteAccount: 'https://arcadeum.test/account/delete',
  }),
}));

describe('PrivacySection', () => {
  let openURL: jest.SpiedFunction<typeof Linking.openURL>;

  beforeEach(() => {
    // openURL resolves to `any` in RN typings; `never` satisfies the mock type.
    openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true as never);
  });

  it('opens the account deletion page directly from the app', () => {
    const { getByTestId } = render(<PrivacySection isAuthenticated />);
    fireEvent.press(getByTestId('settings-privacy-deleteAccount'));
    expect(openURL).toHaveBeenCalledWith(
      'https://arcadeum.test/account/delete',
    );
    fireEvent.press(getByTestId('settings-privacy-manage'));
    expect(openURL).toHaveBeenCalledWith(
      'https://arcadeum.test/settings#privacy',
    );
  });

  it('shows only the privacy policy when signed out', () => {
    const { getByTestId, queryByTestId } = render(
      <PrivacySection isAuthenticated={false} />,
    );
    fireEvent.press(getByTestId('settings-privacy-policy'));
    expect(openURL).toHaveBeenCalledWith('https://arcadeum.test/privacy');
    expect(queryByTestId('settings-privacy-deleteAccount')).toBeNull();
  });
});
