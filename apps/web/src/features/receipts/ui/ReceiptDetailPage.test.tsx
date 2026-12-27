import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { en } from '@/shared/i18n/messages/receipts/en';
import { arcReceipt, paypalReceipt } from './testUtils';

vi.mock('@/shared/i18n', async () => {
  const actual = await vi.importActual<
    typeof import('@/shared/i18n/interpolate')
  >('@/shared/i18n/interpolate');
  return {
    formatMessage: actual.formatMessage,
    useLanguage: () => ({ locale: 'en', messages: {} }),
  };
});

const { session, api } = vi.hoisted(() => ({
  session: { snapshot: { accessToken: 'tok' as string | null } },
  api: { history: vi.fn(), detail: vi.fn() },
}));
vi.mock('@/entities/session/model/useSessionTokens', () => ({
  useSessionTokens: () => session,
}));
vi.mock('../api/receiptsApi', async () => {
  const actual =
    await vi.importActual<typeof import('../api/receiptsApi')>(
      '../api/receiptsApi',
    );
  return { ...actual, receiptsApi: api };
});
vi.mock('@/shared/config/useRoutes', () => ({
  useRoutes: () => ({
    receipts: '/en/account/receipts',
    contact: '/en/contact',
    refunds: '/en/refunds',
  }),
}));

import { ReceiptDetailPage } from './ReceiptDetailPage';

beforeEach(() => {
  vi.clearAllMocks();
  session.snapshot.accessToken = 'tok';
});

describe('ReceiptDetailPage', () => {
  it('shows seller, virtual notice, waiver record, terms and tax line', async () => {
    api.detail.mockResolvedValue(paypalReceipt);
    render(<ReceiptDetailPage receiptNumber={paypalReceipt.receiptNumber} />);
    const doc = await screen.findByTestId('receipt-document');
    expect(doc).toHaveTextContent('Test Seller Ltd');
    expect(doc).toHaveTextContent('[PLACEHOLDER: set LEGAL_ENTITY_ADDRESS]');
    expect(doc).toHaveTextContent(en.detail.virtualNotice);
    expect(doc).toHaveTextContent('you asked for immediate delivery');
    expect(doc).toHaveTextContent('Terms version accepted: 2026-11-30');
    expect(doc).toHaveTextContent(en.detail.taxIncluded);
    expect(doc).toHaveTextContent('Gem pack (550 gems)');
    expect(screen.queryByTestId('receipt-explorer-link')).toBeNull();
  });

  it('links an ARC transaction to the explorer', async () => {
    api.detail.mockResolvedValue(arcReceipt);
    render(<ReceiptDetailPage receiptNumber={arcReceipt.receiptNumber} />);
    const link = await screen.findByTestId('receipt-explorer-link');
    expect(link).toHaveAttribute(
      'href',
      'https://solscan.io/tx/TestSig111?cluster=devnet',
    );
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText(/TestSig111/)).toBeInTheDocument();
    expect(screen.getByText(/devnet/)).toBeInTheDocument();
  });

  it('never renders internal ids', async () => {
    api.detail.mockResolvedValue({
      ...paypalReceipt,
      id: 'mongo-internal-id',
      reference: 'PAYPAL-INTERNAL-REF',
    });
    render(<ReceiptDetailPage receiptNumber={paypalReceipt.receiptNumber} />);
    const doc = await screen.findByTestId('receipt-document');
    expect(doc).not.toHaveTextContent('mongo-internal-id');
    expect(doc).not.toHaveTextContent('PAYPAL-INTERNAL-REF');
  });

  it('offers help with the receipt number prefilled and the refund policy', async () => {
    api.detail.mockResolvedValue(paypalReceipt);
    render(<ReceiptDetailPage receiptNumber={paypalReceipt.receiptNumber} />);
    const contact = await screen.findByTestId('receipt-help-contact');
    const url = new URL(contact.getAttribute('href') ?? '', 'https://x.test');
    expect(url.pathname).toBe('/en/contact');
    expect(url.searchParams.get('subject')).toContain(
      paypalReceipt.receiptNumber,
    );
    expect(url.searchParams.get('message')).toContain(
      paypalReceipt.receiptNumber,
    );
    expect(screen.getByTestId('receipt-help-refunds')).toHaveAttribute(
      'href',
      '/en/refunds',
    );
  });

  it('prints through the browser', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    api.detail.mockResolvedValue(paypalReceipt);
    render(<ReceiptDetailPage receiptNumber={paypalReceipt.receiptNumber} />);
    fireEvent.click(await screen.findByTestId('receipt-print'));
    expect(print).toHaveBeenCalledTimes(1);
  });

  it('shows not found for a missing or foreign receipt', async () => {
    api.detail.mockResolvedValue(null);
    render(<ReceiptDetailPage receiptNumber="R-20261101-ZZZZZZZZ" />);
    expect(await screen.findByTestId('receipt-not-found')).toHaveTextContent(
      en.detail.notFoundTitle,
    );
  });

  it('shows an error state', async () => {
    api.detail.mockRejectedValue(new Error('boom'));
    render(<ReceiptDetailPage receiptNumber={paypalReceipt.receiptNumber} />);
    expect(await screen.findByTestId('receipt-error')).toBeInTheDocument();
  });

  it('asks signed-out visitors to sign in', () => {
    session.snapshot.accessToken = null;
    render(<ReceiptDetailPage receiptNumber={paypalReceipt.receiptNumber} />);
    expect(screen.getByTestId('receipt-signed-out')).toBeInTheDocument();
    expect(api.detail).not.toHaveBeenCalled();
  });
});
