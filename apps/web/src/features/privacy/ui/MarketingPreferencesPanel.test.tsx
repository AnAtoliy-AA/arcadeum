import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { en } from '@/shared/i18n/messages/privacy/en';

const { api } = vi.hoisted(() => ({
  api: { get: vi.fn(), update: vi.fn() },
}));
vi.mock('../api/privacyDataApi', () => ({ marketingApi: api }));

import { MarketingPreferencesPanel } from './MarketingPreferencesPanel';

const copy = en.marketing;
const off = {
  emailMarketing: false,
  emailMarketingUpdatedAt: null,
  pushPromotions: false,
  pushPromotionsUpdatedAt: null,
};

beforeEach(() => vi.clearAllMocks());

describe('MarketingPreferencesPanel', () => {
  it('starts unticked and saves each channel separately', async () => {
    api.get.mockResolvedValue(off);
    api.update.mockResolvedValue({
      ...off,
      emailMarketing: true,
      emailMarketingUpdatedAt: '2026-11-29T00:00:00.000Z',
    });
    render(<MarketingPreferencesPanel token="tok" copy={copy} locale="en" />);
    const email = await screen.findByLabelText(copy.emailLabel);
    const push = screen.getByLabelText(copy.pushLabel);
    expect(email).not.toBeChecked();
    expect(push).not.toBeChecked();

    fireEvent.click(email);
    await waitFor(() =>
      expect(api.update).toHaveBeenCalledWith({ emailMarketing: true }, 'tok'),
    );
    await waitFor(() =>
      expect(screen.getByLabelText(copy.emailLabel)).toBeChecked(),
    );
    expect(screen.getByLabelText(copy.pushLabel)).not.toBeChecked();
  });

  it('reports a save failure and keeps the previous value', async () => {
    api.get.mockResolvedValue(off);
    api.update.mockRejectedValue(new Error('nope'));
    render(<MarketingPreferencesPanel token="tok" copy={copy} locale="en" />);
    fireEvent.click(await screen.findByLabelText(copy.pushLabel));
    expect(await screen.findByRole('alert')).toHaveTextContent(copy.saveError);
    expect(screen.getByLabelText(copy.pushLabel)).not.toBeChecked();
  });

  it('flips at once (optimistic) and reverts with an error if the save fails', async () => {
    api.get.mockResolvedValue(off);
    let reject: (e: Error) => void = () => undefined;
    api.update.mockReturnValue(
      new Promise((_resolve, rej) => {
        reject = rej;
      }),
    );
    render(<MarketingPreferencesPanel token="tok" copy={copy} locale="en" />);
    fireEvent.click(await screen.findByLabelText(copy.emailLabel));
    // Checked before the request settles.
    expect(screen.getByLabelText(copy.emailLabel)).toBeChecked();

    reject(new Error('nope'));
    expect(await screen.findByRole('alert')).toHaveTextContent(copy.saveError);
    expect(screen.getByLabelText(copy.emailLabel)).not.toBeChecked();
  });

  it('shows an error state with retry when loading fails', async () => {
    api.get.mockRejectedValueOnce(new Error('down'));
    api.get.mockResolvedValueOnce(off);
    render(<MarketingPreferencesPanel token="tok" copy={copy} locale="en" />);
    fireEvent.click(await screen.findByText(copy.retry));
    expect(await screen.findByLabelText(copy.emailLabel)).toBeInTheDocument();
  });
});
