// Public client API of the consent manager for other features (e.g. the
// privacy page's "Do not sell or share" control). One store owns consent and
// Global Privacy Control; do not keep a second copy of these choices.
//
// "sale_sharing" is an alias of the `marketing` category: Arcadeum sells no
// data, and the only possible "sharing" (CCPA/CPRA sense) would be marketing
// tags. GPC always denies it.

'use client';

import { effectiveChoices } from './model/consent';
import {
  selectAllowed,
  useConsentStore,
  type ConsentState,
} from './model/consentStore';
import type {
  ConsentChoices,
  ConsentRecord,
  ConsentRegime,
  OptionalConsentCategory,
} from './model/types';

export type ConsentApiCategory = OptionalConsentCategory | 'sale_sharing';

export type ConsentSnapshot = {
  /** False until browser state is read; treat everything optional as denied. */
  ready: boolean;
  /** Choices in force (stored, or the regional default). */
  choices: ConsentChoices;
  /** True when sale/sharing (marketing) is allowed. Always false under GPC. */
  saleSharingAllowed: boolean;
  /** Global Privacy Control signal (Sec-GPC header or navigator flag). */
  gpc: boolean;
  regime: ConsentRegime;
  /** The stored decision, or null when the visitor has not decided yet. */
  record: ConsentRecord | null;
};

function toCategory(category: ConsentApiCategory): OptionalConsentCategory {
  return category === 'sale_sharing' ? 'marketing' : category;
}

function snapshot(state: ConsentState): ConsentSnapshot {
  return {
    ready: state.ready,
    choices: effectiveChoices(state),
    saleSharingAllowed: selectAllowed(state, 'marketing'),
    gpc: state.gpc,
    regime: state.regime,
    record: state.record,
  };
}

/** Current consent. Initializes the store on first use in the browser. */
export function getConsent(): ConsentSnapshot {
  useConsentStore.getState().init();
  return snapshot(useConsentStore.getState());
}

/**
 * Allows or denies one category and persists it. Allowing `marketing` /
 * `sale_sharing` while GPC is on is ignored (stays denied).
 */
export function setCategory(
  category: ConsentApiCategory,
  allowed: boolean,
): void {
  useConsentStore.getState().setCategory(toCategory(category), allowed);
}

/** Calls `listener` on every consent change. Returns an unsubscribe. */
export function subscribe(
  listener: (consent: ConsentSnapshot) => void,
): () => void {
  return useConsentStore.subscribe((state) => listener(snapshot(state)));
}

/** Opens the cookie settings dialog. */
export function openCookieSettings(): void {
  useConsentStore.getState().init();
  useConsentStore.getState().openSettings();
}

/** React hook: true when the category is allowed right now. */
export function useConsentAllowed(category: ConsentApiCategory): boolean {
  return useConsentStore((s) => selectAllowed(s, toCategory(category)));
}

/** React hook: the GPC signal. */
export function useGpc(): boolean {
  return useConsentStore((s) => s.gpc);
}
