import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getConsent, openCookieSettings, setCategory, subscribe } from './api';
import { useConsentStore } from './model/consentStore';

const initial = useConsentStore.getState();

function reset(signals?: string) {
  for (const part of document.cookie.split(';')) {
    const name = part.trim().split('=')[0];
    if (name) document.cookie = `${name}=; path=/; max-age=0`;
  }
  if (signals) document.cookie = `arcadeum_privacy_signals=${signals}; path=/`;
  useConsentStore.setState(initial, true);
}

beforeEach(() => reset());

describe('consent public API', () => {
  it('getConsent initializes and reports regional defaults', () => {
    const consent = getConsent();
    expect(consent.ready).toBe(true);
    expect(consent.record).toBeNull();
    expect(consent.choices.analytics).toBe(false);
    expect(consent.saleSharingAllowed).toBe(false);
  });

  it('setCategory persists one category and keeps the others', () => {
    setCategory('analytics', true);
    setCategory('sale_sharing', true);
    const consent = getConsent();
    expect(consent.record?.method).toBe('custom');
    expect(consent.choices).toEqual({
      preferences: false,
      analytics: true,
      marketing: true,
    });
    expect(consent.saleSharingAllowed).toBe(true);
  });

  it('GPC keeps sale/sharing denied even if requested', () => {
    reset('c%3DUS%26gpc%3D1');
    setCategory('sale_sharing', true);
    const consent = getConsent();
    expect(consent.gpc).toBe(true);
    expect(consent.saleSharingAllowed).toBe(false);
    expect(consent.choices.marketing).toBe(false);
  });

  it('subscribe notifies on change and unsubscribes', () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);
    setCategory('preferences', true);
    expect(listener).toHaveBeenCalled();
    expect(listener.mock.lastCall?.[0].choices.preferences).toBe(true);
    unsubscribe();
    listener.mockClear();
    setCategory('preferences', false);
    expect(listener).not.toHaveBeenCalled();
  });

  it('openCookieSettings opens the dialog', () => {
    openCookieSettings();
    expect(useConsentStore.getState().settingsOpen).toBe(true);
  });
});
