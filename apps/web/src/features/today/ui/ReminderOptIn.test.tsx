import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const marketingGet = vi.fn();
const marketingUpdate = vi.fn();
const state = {
  prefs: { daily_reward_ready: false },
  initialize: vi.fn(),
  enableCategory: vi.fn(),
  disableCategory: vi.fn(),
};

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));
vi.mock('@/features/privacy/api/privacyDataApi', () => ({
  marketingApi: {
    get: (...a: unknown[]) => marketingGet(...a),
    update: (...a: unknown[]) => marketingUpdate(...a),
  },
}));
vi.mock('@/features/notifications/notifications.store', () => {
  const useStore = (sel: (s: typeof state) => unknown) => sel(state);
  useStore.getState = () => state;
  return { useNotificationsStore: useStore };
});

import { ReminderOptIn } from './ReminderOptIn';

describe('ReminderOptIn', () => {
  beforeEach(() => {
    state.prefs.daily_reward_ready = false;
    state.initialize.mockReset().mockResolvedValue(undefined);
    state.enableCategory.mockReset();
    state.disableCategory.mockReset().mockResolvedValue(undefined);
    marketingGet.mockReset().mockResolvedValue({ pushPromotions: false });
    marketingUpdate.mockReset().mockResolvedValue({});
  });

  const box = async () =>
    (await screen.findByTestId('today-reminder-checkbox')) as HTMLInputElement;

  it('is off by default and never pre-checked', async () => {
    render(<ReminderOptIn token="t" />);
    expect((await box()).checked).toBe(false);
  });

  it('records push marketing consent, then enables the category', async () => {
    state.enableCategory.mockImplementation(() => {
      state.prefs.daily_reward_ready = true;
      return Promise.resolve();
    });
    render(<ReminderOptIn token="t" />);
    fireEvent.click(await box());
    await waitFor(() =>
      expect(
        (screen.getByTestId('today-reminder-checkbox') as HTMLInputElement)
          .checked,
      ).toBe(true),
    );
    expect(marketingUpdate).toHaveBeenCalledWith({ pushPromotions: true }, 't');
    expect(state.enableCategory).toHaveBeenCalledWith(
      'daily_reward_ready',
      't',
    );
  });

  it('withdraws consent again when the browser denies permission', async () => {
    state.enableCategory.mockResolvedValue(undefined);
    render(<ReminderOptIn token="t" />);
    fireEvent.click(await box());
    await screen.findAllByRole('alert');
    expect(marketingUpdate).toHaveBeenLastCalledWith(
      { pushPromotions: false },
      't',
    );
    expect(
      (screen.getByTestId('today-reminder-checkbox') as HTMLInputElement)
        .checked,
    ).toBe(false);
  });

  it('turning it off disables the category', async () => {
    state.prefs.daily_reward_ready = true;
    marketingGet.mockResolvedValue({ pushPromotions: true });
    render(<ReminderOptIn token="t" />);
    const el = await box();
    await waitFor(() => expect(el.checked).toBe(true));
    fireEvent.click(el);
    await waitFor(() =>
      expect(state.disableCategory).toHaveBeenCalledWith(
        'daily_reward_ready',
        't',
      ),
    );
  });
});
