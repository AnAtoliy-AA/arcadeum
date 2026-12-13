import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useConsentStore } from '../model/consentStore';
import { ConsentBanner } from './ConsentBanner';
import ConsentSettingsDialog from './ConsentSettingsDialog';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('@/shared/i18n/useLanguage', () => ({
  useLanguage: () => ({ locale: 'en' }),
}));
vi.mock('next/navigation', () => ({
  usePathname: () => '/en',
}));
vi.mock('next/dynamic', () => ({
  default: () => () => null,
}));
vi.mock('@/shared/config/useRoutes', () => ({
  useRoutes: () => ({ cookies: '/en/cookies' }),
}));

const initial = useConsentStore.getState();

function clearCookies() {
  for (const part of document.cookie.split(';')) {
    const name = part.trim().split('=')[0];
    if (name) document.cookie = `${name}=; path=/; max-age=0`;
  }
}

function initWith(signals?: string) {
  clearCookies();
  if (signals) document.cookie = `arcadeum_privacy_signals=${signals}; path=/`;
  useConsentStore.setState(initial, true);
  useConsentStore.getState().init();
}

beforeEach(() => initWith());

describe('ConsentBanner', () => {
  it('is a labelled region with a policy link', () => {
    render(<ConsentBanner />);
    const region = screen.getByRole('region', {
      name: 'pages.cookieConsent.banner.title',
    });
    expect(region).toHaveAttribute(
      'aria-describedby',
      'cookie-consent-description',
    );
    expect(
      screen.getByRole('link', {
        name: 'pages.cookieConsent.banner.policyLink',
      }),
    ).toHaveAttribute('href', '/en/cookies');
    expect(screen.queryByTestId('cookie-banner-gpc')).toBeNull();
  });

  it('gives Accept all and Reject all identical styling (no dark pattern)', () => {
    render(<ConsentBanner />);
    expect(screen.getByTestId('cookie-accept-all').className).toBe(
      screen.getByTestId('cookie-reject-all').className,
    );
  });

  it('records a rejection from the banner', () => {
    render(<ConsentBanner />);
    fireEvent.click(screen.getByTestId('cookie-reject-all'));
    expect(useConsentStore.getState().record?.method).toBe('reject_all');
  });

  it('shows the opt-out copy and GPC notice for US visitors with GPC', () => {
    initWith('c%3DUS%26gpc%3D1');
    render(<ConsentBanner />);
    expect(screen.getByTestId('cookie-banner-gpc')).toHaveTextContent(
      'pages.cookieConsent.banner.gpcNotice',
    );
  });

  it('Customize opens the settings dialog', () => {
    render(<ConsentBanner />);
    fireEvent.click(screen.getByTestId('cookie-customize'));
    expect(useConsentStore.getState().settingsOpen).toBe(true);
  });
});

describe('ConsentSettingsDialog', () => {
  it('renders nothing while closed', () => {
    const { container } = render(<ConsentSettingsDialog />);
    expect(container).toBeEmptyDOMElement();
  });

  it('is a modal dialog with switches for optional categories only', () => {
    act(() => useConsentStore.getState().openSettings());
    render(<ConsentSettingsDialog />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'cookie-settings-title');
    expect(screen.getAllByRole('switch')).toHaveLength(3);
    expect(
      screen.getByText('pages.cookieConsent.dialog.alwaysOn'),
    ).toBeInTheDocument();
    // Opt-in region, no decision yet: everything optional starts off.
    for (const sw of screen.getAllByRole('switch')) {
      expect(sw).toHaveAttribute('aria-checked', 'false');
    }
  });

  it('saves a custom selection', () => {
    act(() => useConsentStore.getState().openSettings());
    render(<ConsentSettingsDialog />);
    fireEvent.click(screen.getByTestId('cookie-toggle-analytics'));
    fireEvent.click(screen.getByTestId('cookie-save'));
    const { record, settingsOpen } = useConsentStore.getState();
    expect(settingsOpen).toBe(false);
    expect(record?.method).toBe('custom');
    expect(record?.choices).toEqual({
      preferences: false,
      analytics: true,
      marketing: false,
    });
  });

  it('closes on Escape without deciding', () => {
    act(() => useConsentStore.getState().openSettings());
    render(<ConsentSettingsDialog />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(useConsentStore.getState().settingsOpen).toBe(false);
    expect(useConsentStore.getState().record).toBeNull();
  });

  it('locks marketing off while GPC is on', () => {
    initWith('c%3DUS%26gpc%3D1');
    act(() => useConsentStore.getState().openSettings());
    render(<ConsentSettingsDialog />);
    const marketing = screen.getByTestId('cookie-toggle-marketing');
    expect(marketing).toBeDisabled();
    expect(marketing).toHaveAttribute('aria-checked', 'false');
  });
});

describe('ConsentManager (server-rendered pending banner)', () => {
  it('renders a pending banner before the stored choice is read', async () => {
    const { ConsentManager } = await import('./ConsentManager');
    useConsentStore.setState(initial, true);
    // Simulate the server / pre-effect render: init has not run.
    const html = (await import('react-dom/server')).renderToString(
      <ConsentManager />,
    );
    expect(html).toContain('data-consent-pending');
    expect(html).toContain('cookie-banner');
  });

  it('drops the banner after hydration when a choice is stored', async () => {
    const { ConsentManager } = await import('./ConsentManager');
    useConsentStore.setState(initial, true);
    useConsentStore.getState().init();
    useConsentStore.getState().rejectAll();
    useConsentStore.setState(initial, true);
    render(<ConsentManager />);
    expect(screen.queryByTestId('cookie-banner')).toBeNull();
  });

  it('keeps the banner (no longer pending) on a first visit', async () => {
    const { ConsentManager } = await import('./ConsentManager');
    initWith();
    render(<ConsentManager />);
    const banner = screen.getByTestId('cookie-banner');
    expect(banner).not.toHaveAttribute('data-consent-pending');
  });
});
