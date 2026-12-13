import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { en } from '@/shared/i18n/messages/arcCheckout';

const create = vi.fn();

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
vi.mock('@/shared/api/solana-pay', () => ({
  createSolanaPayRequest: (...a: unknown[]) => create(...a),
  getSolanaPayStatus: vi.fn(),
}));
vi.mock('next/image', () => ({
  default: (p: { alt: string }) => <span role="img" aria-label={p.alt} />,
}));

import { SolanaPayQR } from './SolanaPayQR';
import { ApiError } from '@/shared/lib/api-client';

const renderQR = (onCancel = vi.fn()) =>
  render(
    <SolanaPayQR
      amount={25}
      tokenAddress="M"
      purpose="shop"
      subjectId="avatar-fox"
      onConfirmed={vi.fn()}
      onCancel={onCancel}
      resume="arc:avatar-fox"
    />,
  );

beforeEach(() => {
  create.mockReset();
  window.history.replaceState(null, '', '/en/shop');
});

describe('SolanaPayQR request errors', () => {
  it('401: asks to sign in (with a return to the item), never a payment error', async () => {
    create.mockRejectedValueOnce(new ApiError('Unauthorized', 401));
    renderQR();
    expect(await screen.findByTestId('sign-in-required')).toBeTruthy();
    expect(screen.queryByText(en.errorCreate)).toBeNull();
    expect(screen.queryByText(en.retry)).toBeNull();
    const cta = screen.getByTestId('sign-in-required-cta');
    expect(cta.getAttribute('href')).toBe(
      `/auth?returnTo=${encodeURIComponent('/en/shop?resume=arc%3Aavatar-fox')}`,
    );
  });

  it('backend reason: shows it and hides a pointless retry', async () => {
    create.mockRejectedValueOnce(
      new ApiError('arc.notConfigured', 503, { message: 'arc.notConfigured' }),
    );
    const onCancel = vi.fn();
    renderQR(onCancel);
    expect(
      (await screen.findByTestId('arc-create-error-message')).textContent,
    ).toBe(en.errors.notConfigured);
    expect(screen.queryByText(en.retry)).toBeNull();
    fireEvent.click(screen.getByTestId('arc-create-error-cancel'));
    expect(onCancel).toHaveBeenCalled();
  });

  it('5xx without a code: service unavailable, retry primary and cancel secondary', async () => {
    create.mockRejectedValueOnce(new ApiError('boom', 502));
    renderQR();
    expect(
      (await screen.findByTestId('arc-create-error-message')).textContent,
    ).toBe(en.errors.serviceUnavailable);
    const retry = screen.getByText(en.retry).closest('button');
    const cancel = screen.getByTestId('arc-create-error-cancel');
    expect(retry?.className).toContain('bg-[var(--primary)]');
    expect(cancel.className).not.toContain('bg-[var(--primary)]');
    expect(cancel.className).not.toContain('bg-[var(--secondary)]');
  });

  it('network failure: offline copy', async () => {
    create.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderQR();
    expect(
      (await screen.findByTestId('arc-create-error-message')).textContent,
    ).toBe(en.errors.offline);
  });
});
