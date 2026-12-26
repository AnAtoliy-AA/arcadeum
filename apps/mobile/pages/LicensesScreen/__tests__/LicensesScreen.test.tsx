import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { render } from '@testing-library/react-native';

jest.mock('@/lib/i18n', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('@/hooks/useColorScheme', () => ({
  useColorScheme: () => ({ colorScheme: 'light', isDarkLike: false }),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('@/lib/licenses.generated', () => ({
  LICENSES: [{ name: 'left-pad', version: '1.0.0', license: 'MIT' }],
}));

// eslint-disable-next-line import/first
import LicensesScreen from '../LicensesScreen';

describe('LicensesScreen', () => {
  it('lists packages with their licence', () => {
    const { getByText } = render(<LicensesScreen />);
    expect(getByText('left-pad')).toBeTruthy();
    expect(getByText('MIT')).toBeTruthy();
  });
});
