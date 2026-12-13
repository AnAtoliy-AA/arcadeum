import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import {
  INSTALL_BANNER_DELAY_MS,
  INSTALL_BANNER_DISMISS_KEY,
  InstallPWABanner,
} from './InstallPWABanner';
import { PWAContext, type PWAContextValue } from './context';

const consent = vi.hoisted(() => ({
  state: { ready: true, record: {} as object | null, regime: 'opt-in' },
}));

vi.mock('@/features/consent', () => ({
  useConsentStore: (sel: (s: typeof consent.state) => unknown) =>
    sel(consent.state),
}));
vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

function ctx(over: Partial<PWAContextValue> = {}): PWAContextValue {
  return {
    canInstall: true,
    isInstalled: false,
    isModalOpen: false,
    openModal: vi.fn(),
    closeModal: vi.fn(),
    install: vi.fn().mockResolvedValue(undefined),
    isPromptAvailable: true,
    ...over,
  };
}

function setup(value: PWAContextValue) {
  return render(
    <PWAContext.Provider value={value}>
      <InstallPWABanner />
    </PWAContext.Provider>,
  );
}

describe('InstallPWABanner', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    consent.state = { ready: true, record: {}, regime: 'opt-in' };
  });
  afterEach(() => vi.useRealTimers());

  const wait = () => act(() => vi.advanceTimersByTime(INSTALL_BANNER_DELAY_MS));

  it('shows after the delay and calls install() from the button', () => {
    const value = ctx();
    setup(value);
    expect(screen.queryByTestId('install-pwa-banner')).toBeNull();
    wait();
    fireEvent.click(screen.getByTestId('install-pwa-banner-cta'));
    expect(value.install).toHaveBeenCalledTimes(1);
  });

  it('is hidden when not installable, installed, or consent undecided', () => {
    setup(ctx({ isPromptAvailable: false }));
    wait();
    expect(screen.queryByTestId('install-pwa-banner')).toBeNull();
  });

  it('waits for a cookie decision', () => {
    consent.state = { ready: true, record: null, regime: 'opt-in' };
    setup(ctx());
    wait();
    expect(screen.queryByTestId('install-pwa-banner')).toBeNull();
  });

  it('dismiss snoozes it', () => {
    setup(ctx());
    wait();
    fireEvent.click(screen.getByText('pwa.install.notNow'));
    expect(screen.queryByTestId('install-pwa-banner')).toBeNull();
    expect(localStorage.getItem(INSTALL_BANNER_DISMISS_KEY)).not.toBeNull();
  });

  it('stays hidden while snoozed', () => {
    localStorage.setItem(INSTALL_BANNER_DISMISS_KEY, String(Date.now()));
    setup(ctx());
    wait();
    expect(screen.queryByTestId('install-pwa-banner')).toBeNull();
  });
});
