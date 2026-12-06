import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { en } from '@/shared/i18n/messages/arcCheckout';

let confirm: ((sig: string) => void) | null = null;
const config = vi.fn();
const getArcRiskAck = vi.fn();
let qrProps: { purpose?: string; subjectId?: string } = {};

vi.mock('@/shared/api/arc-risk-ack', () => ({
  getArcRiskAck: () => getArcRiskAck(),
}));
vi.mock('@/shared/i18n/useLanguage', () => ({
  useLanguage: () => ({ locale: 'en' }),
}));
vi.mock('@/features/checkout-consent', () => ({
  ArcRiskAcknowledgementPanel: (p: { onAcknowledged: () => void }) => (
    <button data-testid="mock-risk" onClick={p.onAcknowledged}>
      risk
    </button>
  ),
  CheckoutConsentPanel: (p: {
    onConfirm: () => void;
    totalLabel: string;
    currency: string;
    itemLabel: string;
  }) => (
    <button data-testid="mock-consent" onClick={p.onConfirm}>
      {p.itemLabel}|{p.totalLabel} {p.currency}
    </button>
  ),
}));

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const path = key.replace('wallet.arcCheckout.', '').split('.');
      let v: unknown = en;
      for (const p of path) v = (v as Record<string, unknown>)?.[p];
      return typeof v === 'string' ? v : key;
    },
  }),
}));
vi.mock('../hooks/useArcConfig', () => ({ useArcConfig: () => config() }));
vi.mock('./SolanaPayQR', () => ({
  SolanaPayQR: (p: {
    tokenAddress: string;
    purpose: string;
    subjectId: string;
    onConfirmed: (s: string) => void;
  }) => {
    confirm = p.onConfirmed;
    qrProps = { purpose: p.purpose, subjectId: p.subjectId };
    return <div data-testid="qr">{p.tokenAddress}</div>;
  },
}));

import { ArcPurchaseFlow } from './ArcPurchaseFlow';
import { ApiError } from '@/shared/lib/api-client';

const MINT = '7aRVHPcJnsGWBZMNe2igQsLQmQb4LCCtpuiJgxHjpump';

beforeEach(() => {
  confirm = null;
  qrProps = {};
  getArcRiskAck.mockReset();
  getArcRiskAck.mockResolvedValue({ acknowledged: true });
  config.mockReturnValue({
    config: {
      configured: true,
      mintAddress: MINT,
      poolAddress: 'p',
      decimals: 6,
    },
    loading: false,
    error: false,
  });
});

const setup = (deliver: (s: string) => Promise<void>) => {
  const onPurchased = vi.fn();
  render(
    <ArcPurchaseFlow
      amount={25}
      deliver={deliver}
      successKey="successGems"
      itemLabel="Starter"
      purpose="gems"
      subjectId="pkg-1"
      onPurchased={onPurchased}
    />,
  );
  return { onPurchased };
};

/** Passes the compliance review step so the QR (payment) is shown. */
const toQr = async (deliver: (s: string) => Promise<void> = vi.fn()) => {
  const res = setup(deliver);
  fireEvent.click(await screen.findByTestId('mock-consent'));
  await screen.findByTestId('qr');
  return res;
};

describe('ArcPurchaseFlow', () => {
  it('pays with the mint served by the backend (not a bundled copy)', async () => {
    await toQr();
    expect(screen.getByTestId('qr').textContent).toBe(MINT);
    expect(qrProps).toEqual({ purpose: 'gems', subjectId: 'pkg-1' });
  });

  it('shows the review step (item and ARC total) before any payment request', async () => {
    setup(vi.fn());
    const review = await screen.findByTestId('mock-consent');
    expect(review.textContent).toBe('Starter|25 ARC');
    expect(screen.queryByTestId('qr')).toBeNull();
  });

  it('asks for the ARC risk acknowledgement first when it was never given', async () => {
    getArcRiskAck.mockResolvedValue({ acknowledged: false });
    setup(vi.fn());
    fireEvent.click(await screen.findByTestId('mock-risk'));
    fireEvent.click(await screen.findByTestId('mock-consent'));
    expect(await screen.findByTestId('qr')).toBeTruthy();
  });

  it('never shows the QR when the requirements cannot be loaded, and can retry', async () => {
    getArcRiskAck.mockRejectedValueOnce(new Error('down'));
    setup(vi.fn());
    expect(await screen.findByTestId('arc-check-failed')).toBeTruthy();
    expect(screen.queryByTestId('qr')).toBeNull();
    fireEvent.click(screen.getByText('wallet.checkoutConsent.arcRisk.retry'));
    expect(await screen.findByTestId('mock-consent')).toBeTruthy();
  });

  it('shows an explicit unavailable state when ARC is not configured', () => {
    config.mockReturnValue({
      config: { configured: false, mintAddress: null },
      loading: false,
      error: false,
    });
    setup(vi.fn());
    expect(
      screen.getByTestId('arc-purchase-unavailable').textContent,
    ).toContain(en.errors.notConfigured);
  });

  it('shows unavailable when the config request failed', () => {
    config.mockReturnValue({ config: null, loading: false, error: true });
    setup(vi.fn());
    expect(screen.getByTestId('arc-purchase-unavailable')).toBeTruthy();
  });

  it('delivers once per confirmation and shows success', async () => {
    const deliver = vi.fn().mockResolvedValue(undefined);
    const { onPurchased } = await toQr(deliver);
    await act(async () => confirm?.('SIG'));
    await waitFor(() =>
      expect(screen.getByTestId('arc-purchase-done')).toBeTruthy(),
    );
    expect(deliver).toHaveBeenCalledWith('SIG');
    expect(onPurchased).toHaveBeenCalledTimes(1);
    expect(screen.getByText(en.successGems)).toBeTruthy();
  });

  it('double confirmation (poll race) does not double submit', async () => {
    let resolve!: () => void;
    const deliver = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    await toQr(deliver);
    await act(async () => {
      confirm?.('SIG');
      confirm?.('SIG');
    });
    expect(deliver).toHaveBeenCalledTimes(1);
    await act(async () => resolve());
  });

  it('a temporary RPC failure retries the SAME signature (no second payment)', async () => {
    const deliver = vi
      .fn()
      .mockRejectedValueOnce(new Error('gems.rpcUnavailable'))
      .mockResolvedValue(undefined);
    await toQr(deliver);
    await act(async () => confirm?.('SIG'));

    const err = await screen.findByTestId('arc-purchase-error');
    expect(err.textContent).toContain(en.errors.rpcUnavailable);

    fireEvent.click(screen.getByText(en.retry));
    await waitFor(() =>
      expect(screen.getByTestId('arc-purchase-done')).toBeTruthy(),
    );
    expect(deliver).toHaveBeenNthCalledWith(2, 'SIG');
  });

  it('a final failure (payment too low) offers no retry', async () => {
    const deliver = vi.fn().mockRejectedValue(new Error('gems.paymentTooLow'));
    await toQr(deliver);
    await act(async () => confirm?.('SIG'));
    const err = await screen.findByTestId('arc-purchase-error');
    expect(err.textContent).toContain(en.errors.paymentTooLow);
    expect(screen.queryByText(en.retry)).toBeNull();
  });

  it('an unknown error shows the generic message', async () => {
    await toQr(vi.fn().mockRejectedValue(new Error('weird')));
    await act(async () => confirm?.('SIG'));
    expect(
      (await screen.findByTestId('arc-purchase-error')).textContent,
    ).toContain(en.errorGeneric);
  });

  it('401 on the risk check: asks to sign in, never reaches the QR', async () => {
    getArcRiskAck.mockRejectedValue(new ApiError('Unauthorized', 401));
    setup(vi.fn());
    expect(await screen.findByTestId('sign-in-required')).toBeTruthy();
    expect(screen.queryByTestId('qr')).toBeNull();
    expect(screen.queryByTestId('arc-check-failed')).toBeNull();
  });

  it('401 on delivery: asks to sign in instead of a payment error', async () => {
    await toQr(vi.fn().mockRejectedValue(new ApiError('Unauthorized', 401)));
    await act(async () => confirm?.('SIG'));
    expect(await screen.findByTestId('sign-in-required')).toBeTruthy();
    expect(screen.queryByTestId('arc-purchase-error')).toBeNull();
  });

  it('signed in: the risk acknowledgement still runs before consent', async () => {
    getArcRiskAck.mockResolvedValue({ acknowledged: false });
    setup(vi.fn());
    fireEvent.click(await screen.findByTestId('mock-risk'));
    expect(await screen.findByTestId('mock-consent')).toBeTruthy();
  });
});
