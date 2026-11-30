import { create } from 'zustand';
import {
  ALL_DENIED,
  ALL_GRANTED,
  createRecord,
  effectiveChoices,
  isAllowed,
} from './consent';
import { regimeForCountry } from './region';
import {
  purgeDeclined,
  readPrivacySignals,
  readStoredConsent,
  writeStoredConsent,
} from '../lib/browser';
import type {
  ConsentCategory,
  ConsentChoices,
  ConsentMethod,
  ConsentRecord,
  ConsentRegime,
  OptionalConsentCategory,
} from './types';

export type ConsentState = {
  /** False until the browser state has been read (never true on the server). */
  ready: boolean;
  record: ConsentRecord | null;
  regime: ConsentRegime;
  gpc: boolean;
  country: string | null;
  /** The customize dialog is open. */
  settingsOpen: boolean;
  init: () => void;
  acceptAll: () => void;
  rejectAll: () => void;
  save: (choices: ConsentChoices) => void;
  /** Changes one category, keeping the others as currently in force. */
  setCategory: (category: OptionalConsentCategory, allowed: boolean) => void;
  openSettings: () => void;
  closeSettings: () => void;
};

export const useConsentStore = create<ConsentState>((set, get) => {
  const decide = (method: ConsentMethod, choices: ConsentChoices) => {
    // A click can land before the mount effect has read browser state.
    if (!get().ready) get().init();
    const record = createRecord(method, choices, get().gpc);
    writeStoredConsent(record);
    purgeDeclined(record.choices);
    set({ record, settingsOpen: false });
  };

  return {
    ready: false,
    record: null,
    regime: 'opt-in',
    gpc: false,
    country: null,
    settingsOpen: false,
    init: () => {
      if (get().ready || typeof window === 'undefined') return;
      const signals = readPrivacySignals();
      const record = readStoredConsent();
      const regime = regimeForCountry(signals.country);
      purgeDeclined(effectiveChoices({ record, regime, gpc: signals.gpc }));
      set({
        ready: true,
        record,
        regime,
        gpc: signals.gpc,
        country: signals.country,
      });
    },
    acceptAll: () => decide('accept_all', ALL_GRANTED),
    rejectAll: () => decide('reject_all', ALL_DENIED),
    save: (choices) => decide('custom', choices),
    setCategory: (category, allowed) => {
      if (!get().ready) get().init();
      decide('custom', { ...effectiveChoices(get()), [category]: allowed });
    },
    openSettings: () => set({ settingsOpen: true }),
    closeSettings: () => set({ settingsOpen: false }),
  };
});

/** Effective choices for a state snapshot (defaults when undecided). */
export function selectChoices(state: ConsentState): ConsentChoices {
  return effectiveChoices(state);
}

/** True when the category may run. Nothing optional runs before `ready`. */
export function selectAllowed(
  state: ConsentState,
  category: ConsentCategory,
): boolean {
  if (category === 'necessary') return true;
  return state.ready && isAllowed(state, category);
}

/** The banner shows until the visitor makes a choice. */
export function selectBannerVisible(state: ConsentState): boolean {
  return state.ready && state.record === null;
}
