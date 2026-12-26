import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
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
    shop: '/en/shop',
    receiptDetail: (n: string) => `/en/account/receipts/${n}`,
  }),
}));

import { PurchasesPage } from './PurchasesPage';

const page = (items: unknown[], total: number) => ({
  items,
  total,
  page: 1,
  pageSize: 10,
});

beforeEach(() => {
  vi.clearAllMocks();
  session.snapshot.accessToken = 'tok';
});

describe('PurchasesPage', () => {
  it('asks signed-out visitors to sign in without calling the API', () => {
    session.snapshot.accessToken = null;
    render(<PurchasesPage />);
    expect(screen.getByText(en.list.signedOut)).toBeInTheDocument();
    expect(api.history).not.toHaveBeenCalled();
  });

  it('shows loading first, then the purchases with method and amount', async () => {
    api.history.mockResolvedValue(page([paypalReceipt, arcReceipt], 2));
    render(<PurchasesPage />);
    expect(screen.getByText(en.list.loading)).toBeInTheDocument();
    const rows = await screen.findAllByTestId('receipt-row');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('$4.99');
    expect(rows[0]).toHaveTextContent('PayPal');
    expect(rows[0]).toHaveTextContent('Paid');
    expect(rows[0]).toHaveTextContent(paypalReceipt.receiptNumber);
    expect(rows[1]).toHaveTextContent('1,200 ARC');
    expect(api.history).toHaveBeenCalledWith(1, 'tok');
  });

  it('shows a friendly empty state with a shop link', async () => {
    api.history.mockResolvedValue(page([], 0));
    render(<PurchasesPage />);
    expect(await screen.findByTestId('receipts-empty')).toHaveTextContent(
      en.list.emptyTitle,
    );
    expect(
      screen.getByRole('link', { name: en.list.emptyAction }),
    ).toHaveAttribute('href', '/en/shop');
  });

  it('shows an error with retry', async () => {
    api.history.mockRejectedValueOnce(new Error('boom'));
    api.history.mockResolvedValueOnce(page([paypalReceipt], 1));
    render(<PurchasesPage />);
    expect(await screen.findByTestId('receipts-error')).toBeInTheDocument();
    fireEvent.click(screen.getByText(en.list.retry));
    expect(await screen.findByTestId('receipt-row')).toBeInTheDocument();
  });

  it('paginates', async () => {
    api.history.mockResolvedValue(page([paypalReceipt], 25));
    render(<PurchasesPage />);
    await screen.findByTestId('receipt-row');
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByTestId('receipts-prev')).toBeDisabled();
    fireEvent.click(screen.getByTestId('receipts-next'));
    await waitFor(() => expect(api.history).toHaveBeenCalledWith(2, 'tok'));
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
  });
});
