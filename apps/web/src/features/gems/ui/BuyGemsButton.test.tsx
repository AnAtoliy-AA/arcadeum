import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BuyGemsButton } from './BuyGemsButton';
import { useSignInPromptStore } from '@/features/auth-gate';

const mockBuyGemsAction = vi.hoisted(() => vi.fn());
vi.mock('../server/gems.actions', () => ({
  buyGemsAction: mockBuyGemsAction,
}));

vi.mock('@/shared/i18n/useTranslation', async () => {
  const { en } = await import('@/shared/i18n/messages/wallet');
  return {
    useTranslation: () => ({
      t: (key: string, params?: Record<string, string | number>) => {
        let v: unknown = en;
        for (const p of key.replace('wallet.', '').split('.')) {
          v = (v as Record<string, unknown>)?.[p];
        }
        let out = typeof v === 'string' ? v : key;
        for (const [k, val] of Object.entries(params ?? {})) {
          out = out.replace(`{{${k}}}`, String(val));
        }
        return out;
      },
    }),
  };
});

const locationMock = {
  href: '',
  pathname: '/en/wallet',
  search: '',
  hash: '',
};
Object.defineProperty(window, 'location', {
  value: locationMock,
  writable: true,
});

beforeEach(() => {
  vi.clearAllMocks();
  locationMock.href = '';
  locationMock.search = '';
  useSignInPromptStore.getState().hide();
});

const renderButton = (isAuthenticated = true) =>
  render(
    <BuyGemsButton
      packageId="pkg-1"
      itemLabel="Starter (550 gems)"
      totalLabel="$4.99"
      isAuthenticated={isAuthenticated}
    />,
  );

/** Opens the review step and ticks the waiver, then confirms. */
const reviewAndConfirm = () => {
  fireEvent.click(screen.getByTestId('buy-gems-btn-pkg-1'));
  fireEvent.click(screen.getByTestId('checkout-waiver-checkbox'));
  fireEvent.click(screen.getByTestId('checkout-confirm'));
};

describe('BuyGemsButton', () => {
  it('renders the localized PayPal label', () => {
    renderButton();
    expect(screen.getByTestId('buy-gems-btn-pkg-1').textContent).toBe(
      'Buy with PayPal',
    );
  });

  it('asks unauthenticated users to sign in without opening checkout', () => {
    renderButton(false);
    fireEvent.click(screen.getByTestId('buy-gems-btn-pkg-1'));
    expect(useSignInPromptStore.getState()).toMatchObject({
      open: true,
      returnTo: '/en/wallet?resume=gems-paypal%3Apkg-1',
    });
    expect(screen.queryByTestId('checkout-consent-panel')).toBeNull();
    expect(mockBuyGemsAction).not.toHaveBeenCalled();
  });

  it('reopens the review step after sign-in via the resume intent', () => {
    locationMock.search = '?resume=gems-paypal%3Apkg-1';
    window.history.replaceState = vi.fn();
    renderButton(true);
    expect(screen.getByTestId('checkout-consent-panel')).toBeTruthy();
    expect(mockBuyGemsAction).not.toHaveBeenCalled();
  });

  it('shows the review step with total, tax line and virtual-currency notice before any order', () => {
    renderButton();
    fireEvent.click(screen.getByTestId('buy-gems-btn-pkg-1'));
    expect(screen.getByTestId('checkout-consent-panel')).toBeTruthy();
    expect(screen.getByTestId('checkout-total').textContent).toBe('$4.99 USD');
    expect(screen.getByTestId('checkout-tax-line').textContent).toContain(
      'taxes are included',
    );
    expect(
      screen.getByTestId('checkout-virtual-currency-notice').textContent,
    ).toContain('no real-world monetary value');
    expect(mockBuyGemsAction).not.toHaveBeenCalled();
  });

  it('keeps the waiver unticked and refuses to order until it is ticked', () => {
    renderButton();
    fireEvent.click(screen.getByTestId('buy-gems-btn-pkg-1'));
    const box = screen.getByTestId('checkout-waiver-checkbox');
    expect((box as HTMLInputElement).checked).toBe(false);
    fireEvent.click(screen.getByTestId('checkout-confirm'));
    expect(mockBuyGemsAction).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toContain('tick this box');
  });

  it('creates the order with both consents and redirects to PayPal', async () => {
    mockBuyGemsAction.mockResolvedValue({
      ok: true,
      approveUrl: 'https://paypal.com/approve/PP-123',
      paypalOrderId: 'PP-123',
    });
    renderButton();
    reviewAndConfirm();
    await waitFor(() =>
      expect(mockBuyGemsAction).toHaveBeenCalledWith({
        packageId: 'pkg-1',
        acceptImmediateDelivery: true,
        acknowledgeVirtualCurrency: true,
      }),
    );
    await waitFor(() =>
      expect(locationMock.href).toBe('https://paypal.com/approve/PP-123'),
    );
  });

  it('shows a region message for a sanctions block', async () => {
    mockBuyGemsAction.mockResolvedValue({
      ok: false,
      error: 'blocked',
      blockKey: 'regionBlocked',
    });
    renderButton();
    reviewAndConfirm();
    expect(
      (await screen.findByTestId('buy-gems-error-pkg-1')).textContent,
    ).toBe('Purchases are not available in your region.');
  });

  it('shows a localized message instead of alert() for API errors', async () => {
    mockBuyGemsAction.mockResolvedValue({ ok: false, error: 'not_found' });
    renderButton();
    reviewAndConfirm();
    expect(
      (await screen.findByTestId('buy-gems-error-pkg-1')).textContent,
    ).toBe('This package was not found.');
  });

  it('asks to sign in when the action returns unauthorized', async () => {
    mockBuyGemsAction.mockResolvedValue({ ok: false, error: 'unauthorized' });
    renderButton();
    reviewAndConfirm();
    await waitFor(() =>
      expect(useSignInPromptStore.getState().open).toBe(true),
    );
    expect(locationMock.href).toBe('');
  });
});
