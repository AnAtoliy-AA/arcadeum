// Browser-side persistence for the consent record and privacy signals, plus
// purging of storage that belongs to declined categories.

import { decodeRecord, encodeRecord } from '../model/consent';
import {
  COOKIE_INVENTORY,
  matchesStorageName,
  type InventoryEntry,
} from '../model/inventory';
import { decodePrivacySignals } from '../model/region';
import {
  CONSENT_COOKIE_NAME,
  CONSENT_MAX_AGE_SECONDS,
  PRIVACY_SIGNALS_COOKIE_NAME,
  type ConsentChoices,
  type ConsentRecord,
  type PrivacySignals,
} from '../model/types';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  for (const part of document.cookie.split(';')) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === name) return rest.join('=');
  }
  return null;
}

function cookieNames(): string[] {
  if (typeof document === 'undefined' || !document.cookie) return [];
  return document.cookie
    .split(';')
    .map((part) => part.trim().split('=')[0])
    .filter(Boolean);
}

export function readStoredConsent(): ConsentRecord | null {
  return decodeRecord(readCookie(CONSENT_COOKIE_NAME));
}

export function writeStoredConsent(record: ConsentRecord): void {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${CONSENT_COOKIE_NAME}=${encodeRecord(record)}; path=/; max-age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

type GpcNavigator = Navigator & { globalPrivacyControl?: boolean };

/** Signals from the proxy cookie, OR-ed with the browser's own GPC flag. */
export function readPrivacySignals(): PrivacySignals {
  const signals = decodePrivacySignals(readCookie(PRIVACY_SIGNALS_COOKIE_NAME));
  const browserGpc =
    typeof navigator !== 'undefined' &&
    (navigator as GpcNavigator).globalPrivacyControl === true;
  return { ...signals, gpc: signals.gpc || browserGpc };
}

function expireCookie(name: string): void {
  const base = `${name}=; path=/; max-age=0; SameSite=Lax`;
  document.cookie = base;
  // PostHog sets its cookie on the registrable domain (e.g. .arcadeum.games).
  const parts = window.location.hostname.split('.');
  for (let i = 0; i < parts.length - 1; i += 1) {
    document.cookie = `${base}; domain=.${parts.slice(i).join('.')}`;
  }
}

function storageKeys(storage: Storage): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key !== null) keys.push(key);
  }
  return keys;
}

function purgeEntry(entry: InventoryEntry): void {
  const matches = (key: string) =>
    entry.names.some((pattern) => matchesStorageName(pattern, key));
  if (entry.kind === 'cookie') {
    cookieNames().filter(matches).forEach(expireCookie);
    return;
  }
  if (entry.kind === 'localStorage' || entry.kind === 'sessionStorage') {
    const storage =
      entry.kind === 'localStorage'
        ? window.localStorage
        : window.sessionStorage;
    storageKeys(storage)
      .filter(matches)
      .forEach((key) => storage.removeItem(key));
  }
}

/**
 * Removes every cookie and storage key of the declined categories. Runs on
 * load and after each decision, so declined data never outlives a visit.
 */
export function purgeDeclined(choices: ConsentChoices): void {
  if (typeof window === 'undefined') return;
  try {
    for (const entry of COOKIE_INVENTORY) {
      if (entry.category === 'necessary') continue;
      if (choices[entry.category]) continue;
      purgeEntry(entry);
    }
  } catch {
    // Storage can throw in private mode; purging is best-effort.
  }
}
