import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { en } from '@/shared/i18n/messages/checkoutConsent';

vi.mock('@/shared/i18n/useTranslation', async () =>
  (await import('./test-i18n')).walletEnTranslation(),
);

import { CheckoutConsentPanel } from './CheckoutConsentPanel';

const renderPanel = (overrides = {}) => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <CheckoutConsentPanel
      itemLabel="Starter (550 gems)"
      totalLabel="$4.99"
      currency="USD"
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...overrides}
    />,
  );
  return { onConfirm, onCancel };
};

describe('CheckoutConsentPanel', () => {
  it('shows item, total with currency, tax statement and virtual-currency notice', () => {
    renderPanel();
    expect(screen.getByText('Starter (550 gems)')).toBeTruthy();
    expect(screen.getByTestId('checkout-total').textContent).toBe('$4.99 USD');
    expect(screen.getByTestId('checkout-tax-line').textContent).toBe(
      en.taxIncluded,
    );
    expect(
      screen.getByTestId('checkout-virtual-currency-notice').textContent,
    ).toBe(en.virtualCurrencyNotice);
  });

  it('uses the exact agreed waiver wording, unticked and required', () => {
    renderPanel();
    const box = screen.getByRole('checkbox', {
      name: new RegExp(en.waiverLabel.slice(0, 30)),
    });
    expect(box).not.toBeChecked();
    expect(box).toBeRequired();
    expect(en.waiverLabel).toBe(
      'I want my purchase delivered immediately. I understand that I lose my right of withdrawal once delivery starts.',
    );
  });

  it('blocks confirmation until the waiver is ticked, then confirms', () => {
    const { onConfirm } = renderPanel();
    fireEvent.click(screen.getByTestId('checkout-confirm'));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toBe(en.waiverRequired);

    fireEvent.click(screen.getByTestId('checkout-waiver-checkbox'));
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(screen.getByTestId('checkout-confirm'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('crypto checkouts hide the fiat tax line but keep the notice', () => {
    renderPanel({ currency: 'ARC', totalLabel: '1,200', showTaxLine: false });
    expect(screen.queryByTestId('checkout-tax-line')).toBeNull();
    expect(screen.getByTestId('checkout-total').textContent).toBe('1,200 ARC');
    expect(screen.getByTestId('checkout-virtual-currency-notice')).toBeTruthy();
  });

  it('cancel calls back without confirming', () => {
    const { onConfirm, onCancel } = renderPanel();
    fireEvent.click(screen.getByText(en.cancel));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
