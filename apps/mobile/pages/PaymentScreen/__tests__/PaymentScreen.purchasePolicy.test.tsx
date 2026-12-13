import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import React from 'react';
import { render } from '@testing-library/react-native';

const mockPurchasesAvailable = jest.fn(() => false);
jest.mock('@/lib/purchasePolicy', () => ({
  arePurchasesAvailable: () => mockPurchasesAvailable(),
}));
jest.mock('@/lib/i18n', () => ({
  useTranslation: () => ({ t: (key: string) => key, locale: 'en' }),
}));
jest.mock('@/hooks/useColorScheme', () => ({
  useColorScheme: () => ({ colorScheme: 'dark', isDarkLike: true }),
}));

/* eslint-disable @typescript-eslint/no-require-imports */
const PaymentScreen = (
  require('../PaymentScreen') as { default: () => React.ReactElement }
).default;
const SupportScreen = (
  require('../../SupportScreen/SupportScreen') as {
    default: () => React.ReactElement;
  }
).default;
/* eslint-enable @typescript-eslint/no-require-imports */

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn() }));

describe('native purchase policy', () => {
  beforeEach(() => {
    mockPurchasesAvailable.mockReturnValue(false);
  });

  it('payment screen shows an unavailable notice instead of the PayPal form', () => {
    const { getByTestId, getByText, queryByText } = render(<PaymentScreen />);
    expect(getByTestId('payment-unavailable')).toBeTruthy();
    expect(getByText('payments.unavailableInApp.title')).toBeTruthy();
    expect(queryByText('payments.submit')).toBeNull();
  });

  it('payment screen keeps the form when purchases are enabled', () => {
    mockPurchasesAvailable.mockReturnValue(true);
    const { queryByTestId, getByText } = render(<PaymentScreen />);
    expect(queryByTestId('payment-unavailable')).toBeNull();
    expect(getByText('payments.submit')).toBeTruthy();
  });

  it('support screen hides every contribute/payment action', () => {
    const { queryByTestId, queryByText } = render(<SupportScreen />);
    expect(queryByTestId('support-contribute')).toBeNull();
    expect(queryByText('support.contribute.paymentCta')).toBeNull();
  });

  it('support screen shows contribute actions when purchases are enabled', () => {
    mockPurchasesAvailable.mockReturnValue(true);
    const { getByTestId } = render(<SupportScreen />);
    expect(getByTestId('support-contribute')).toBeTruthy();
  });
});
