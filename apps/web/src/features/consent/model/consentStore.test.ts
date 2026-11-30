import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decodeRecord } from './consent';
import {
  selectAllowed,
  selectBannerVisible,
  useConsentStore,
} from './consentStore';
import { COOKIE_INVENTORY, matchesStorageName } from './inventory';
import { CONSENT_COOKIE_NAME } from './types';

function clearCookies() {
  for (const part of document.cookie.split(';')) {
    const name = part.trim().split('=')[0];
    if (name) document.cookie = `${name}=; path=/; max-age=0`;
  }
}

function readConsentCookie(): string | undefined {
  return document.cookie
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${CONSENT_COOKIE_NAME}=`))
    ?.slice(CONSENT_COOKIE_NAME.length + 1);
}

function setGpc(value: boolean | undefined) {
  Object.defineProperty(navigator, 'globalPrivacyControl', {
    configurable: true,
    get: () => value,
  });
}

const initial = useConsentStore.getState();

beforeEach(() => {
  clearCookies();
  window.localStorage.clear();
  window.sessionStorage.clear();
  setGpc(undefined);
  useConsentStore.setState(initial, true);
});

afterEach(() => {
  setGpc(undefined);
});

describe('consent store', () => {
  it('is not ready (and allows nothing optional) before init', () => {
    const state = useConsentStore.getState();
    expect(state.ready).toBe(false);
    expect(selectBannerVisible(state)).toBe(false);
    expect(selectAllowed(state, 'analytics')).toBe(false);
    expect(selectAllowed(state, 'necessary')).toBe(true);
  });

  it('shows the banner on a first visit and defaults to opt-in', () => {
    useConsentStore.getState().init();
    const state = useConsentStore.getState();
    expect(state.ready).toBe(true);
    expect(state.regime).toBe('opt-in');
    expect(selectBannerVisible(state)).toBe(true);
    expect(selectAllowed(state, 'analytics')).toBe(false);
  });

  it('uses the proxy country to pick the opt-out regime', () => {
    document.cookie = 'arcadeum_privacy_signals=c%3DUS%26r%3DCA; path=/';
    useConsentStore.getState().init();
    const state = useConsentStore.getState();
    expect(state.regime).toBe('opt-out');
    expect(state.country).toBe('US');
    expect(selectAllowed(state, 'analytics')).toBe(true);
    expect(selectBannerVisible(state)).toBe(true);
  });

  it('honors GPC from the proxy cookie or the browser', () => {
    document.cookie = 'arcadeum_privacy_signals=c%3DUS%26gpc%3D1; path=/';
    useConsentStore.getState().init();
    expect(useConsentStore.getState().gpc).toBe(true);
    expect(selectAllowed(useConsentStore.getState(), 'analytics')).toBe(false);

    useConsentStore.setState(initial, true);
    clearCookies();
    setGpc(true);
    useConsentStore.getState().init();
    expect(useConsentStore.getState().gpc).toBe(true);
  });

  it('accept all stores a versioned, timestamped first-party cookie', () => {
    const store = useConsentStore.getState();
    store.init();
    store.acceptAll();
    const record = decodeRecord(readConsentCookie());
    expect(record?.method).toBe('accept_all');
    expect(record?.choices).toEqual({
      preferences: true,
      analytics: true,
      marketing: true,
    });
    expect(Date.parse(record?.ts ?? '')).not.toBeNaN();
    expect(selectBannerVisible(useConsentStore.getState())).toBe(false);
  });

  it('reject all purges analytics and preference storage but keeps necessary', () => {
    document.cookie = 'ph_phc_test_posthog=abc; path=/';
    window.localStorage.setItem('ph_phc_test_posthog', '{}');
    window.localStorage.setItem('arcadeum_attribution_v1', '{}');
    window.localStorage.setItem('arcadeum.chat.collapsed', 'true');
    window.localStorage.setItem('arcadeum_sudoku_game_v1', '{}');
    window.localStorage.setItem('arcadeum_anon_id', 'anon_1234');

    const store = useConsentStore.getState();
    store.init();
    store.rejectAll();

    expect(document.cookie).not.toContain('ph_phc_test_posthog');
    expect(window.localStorage.getItem('ph_phc_test_posthog')).toBeNull();
    expect(window.localStorage.getItem('arcadeum_attribution_v1')).toBeNull();
    expect(window.localStorage.getItem('arcadeum.chat.collapsed')).toBeNull();
    expect(window.localStorage.getItem('arcadeum_sudoku_game_v1')).toBe('{}');
    expect(window.localStorage.getItem('arcadeum_anon_id')).toBe('anon_1234');
    expect(decodeRecord(readConsentCookie())?.method).toBe('reject_all');
  });

  it('restores a stored choice on the next visit without the banner', () => {
    useConsentStore.getState().init();
    useConsentStore
      .getState()
      .save({ preferences: true, analytics: false, marketing: false });
    useConsentStore.setState(initial, true);

    useConsentStore.getState().init();
    const state = useConsentStore.getState();
    expect(selectBannerVisible(state)).toBe(false);
    expect(selectAllowed(state, 'preferences')).toBe(true);
    expect(selectAllowed(state, 'analytics')).toBe(false);
  });

  it('opens and closes the settings dialog', () => {
    useConsentStore.getState().openSettings();
    expect(useConsentStore.getState().settingsOpen).toBe(true);
    useConsentStore
      .getState()
      .save({ preferences: false, analytics: true, marketing: false });
    expect(useConsentStore.getState().settingsOpen).toBe(false);
  });
});

describe('cookie inventory', () => {
  it('has unique ids and never lists a key in two categories', () => {
    const ids = COOKIE_INVENTORY.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const optional = COOKIE_INVENTORY.filter((e) => e.category !== 'necessary');
    const necessaryNames = COOKIE_INVENTORY.filter(
      (e) => e.category === 'necessary',
    ).flatMap((e) => e.names);
    for (const entry of optional) {
      for (const name of entry.names) {
        if (name.includes('*')) continue;
        expect(necessaryNames.some((p) => matchesStorageName(p, name))).toBe(
          false,
        );
      }
    }
  });

  it('matches wildcard patterns', () => {
    expect(matchesStorageName('ph_*_posthog', 'ph_phc_abc_posthog')).toBe(true);
    expect(matchesStorageName('ph_*_posthog', 'ph_other')).toBe(false);
    expect(
      matchesStorageName('arcadeum.chat.collapsed', 'arcadeumXchatXcollapsed'),
    ).toBe(false);
  });
});
