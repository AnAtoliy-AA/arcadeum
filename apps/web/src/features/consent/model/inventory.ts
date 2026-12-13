// Single source of truth for every cookie, storage key and tracking service
// the web app uses. The consent manager purges entries of declined
// categories from it, and the cookie policy page renders its table from it.
// When you add a cookie or storage key, add it here (and its purpose text
// under `pages.cookieConsent.inventory` in every locale).

import type { CookieConsentI18n } from '@/shared/i18n/messages/pages/cookie-consent/en';
import type { ConsentCategory } from './types';

/** Inventory ids double as purpose keys in `pages.cookieConsent.inventory`. */
export type InventoryId = keyof CookieConsentI18n['inventory'];

export type StorageKind =
  | 'cookie'
  | 'localStorage'
  | 'sessionStorage'
  | 'cacheStorage'
  /** A cookieless service that stores nothing on the device. */
  | 'none';

export type StorageDuration =
  | { unit: 'session' }
  | { unit: 'persistent' }
  | { unit: 'minutes' | 'days'; count: number };

/** Only present when the matching analytics provider is configured. */
export type InventoryCondition = 'posthog' | 'plausible' | 'vercel';

export type InventoryEntry = {
  /** Stable id, also the i18n key of the purpose text. */
  id: InventoryId;
  /** Exact names, or prefixes ending in `*`. */
  names: readonly string[];
  kind: StorageKind;
  category: ConsentCategory;
  party: 'first' | 'third';
  /** Who sets or receives it. */
  provider: string;
  duration: StorageDuration;
  condition?: InventoryCondition;
};

const APP = 'Arcadeum';
const persistent: StorageDuration = { unit: 'persistent' };
const session: StorageDuration = { unit: 'session' };
const days = (count: number): StorageDuration => ({ unit: 'days', count });

// prettier-ignore
export const COOKIE_INVENTORY: readonly InventoryEntry[] = [
  // Strictly necessary
  { id: 'consent', names: ['arcadeum_consent'], kind: 'cookie', category: 'necessary', party: 'first', provider: APP, duration: days(180) },
  { id: 'privacySignals', names: ['arcadeum_privacy_signals'], kind: 'cookie', category: 'necessary', party: 'first', provider: APP, duration: session },
  { id: 'authAccess', names: ['access_token', 'web_access_token', 'dev_access_token'], kind: 'cookie', category: 'necessary', party: 'first', provider: APP, duration: { unit: 'minutes', count: 15 } },
  { id: 'authRefresh', names: ['refresh_token', 'dev_refresh_token'], kind: 'cookie', category: 'necessary', party: 'first', provider: APP, duration: days(30) },
  { id: 'sessionTokens', names: ['web_session_tokens_v1', 'web_session_logout_v1', 'web_session_refresh_lock'], kind: 'localStorage', category: 'necessary', party: 'first', provider: APP, duration: persistent },
  { id: 'sessionTab', names: ['web_session_tab_id', 'oauth_code_verifier', 'oauth_state'], kind: 'sessionStorage', category: 'necessary', party: 'first', provider: APP, duration: session },
  { id: 'guestId', names: ['arcadeum_anon_id'], kind: 'cookie', category: 'necessary', party: 'first', provider: APP, duration: days(365) },
  { id: 'guestIdStorage', names: ['arcadeum_anon_id'], kind: 'localStorage', category: 'necessary', party: 'first', provider: APP, duration: persistent },
  { id: 'languageTheme', names: ['app-language', 'app-theme', 'app-theme-preference'], kind: 'cookie', category: 'necessary', party: 'first', provider: APP, duration: days(365) },
  { id: 'settings', names: ['aicoapp_web_settings_v1', 'app-theme-storage'], kind: 'localStorage', category: 'necessary', party: 'first', provider: APP, duration: persistent },
  { id: 'gameProgress', names: ['arcadeum_*_game_v1', 'arcadeum_game_2048_v1', 'arcadeum_solo_*', 'arcadeum_local_stats_v1', 'arcadeum_daily_streak_v1', 'arcadeum_chess_*puzzle*', 'arcadeum_puzzle_*', 'arcadeum_rush_best_*', 'arcadeum_chess_daily_pb_*', 'arcadeum_pet_collection_v2', 'arcadeum_pet_state', 'offline_*'], kind: 'localStorage', category: 'necessary', party: 'first', provider: APP, duration: persistent },
  { id: 'paymentNote', names: ['pending_payment_note'], kind: 'localStorage', category: 'necessary', party: 'first', provider: APP, duration: persistent },
  { id: 'offlineGames', names: ['arcadeum-offline-downloads-v1', 'arcadeum-game-cache-*'], kind: 'cacheStorage', category: 'necessary', party: 'first', provider: APP, duration: persistent },
  { id: 'plausibleOptOut', names: ['plausible_ignore'], kind: 'localStorage', category: 'necessary', party: 'first', provider: APP, duration: persistent, condition: 'plausible' },

  // Preferences (cleared when declined)
  { id: 'dismissedNotices', names: ['arc-announcement-dismissed'], kind: 'cookie', category: 'preferences', party: 'first', provider: APP, duration: days(365) },
  { id: 'dismissedNoticesStorage', names: ['arc:announcements:dismissed', 'arcadeum-offline-prompt-dismissed', 'arcadeum_tutorials_v1', 'arcadeum_last_seen_level', 'arcadeum_reengagement_v1'], kind: 'localStorage', category: 'preferences', party: 'first', provider: APP, duration: persistent },
  { id: 'uiLayout', names: ['arcadeum.chat.collapsed', 'game-music-player-pos', 'arcadeum_pet_home_pos'], kind: 'localStorage', category: 'preferences', party: 'first', provider: APP, duration: persistent },
  { id: 'chessDisplay', names: ['arcadeum_chess_board_theme', 'arcadeum_chess_piece_style', 'arcadeum_chess_sound_volume', 'arcadeum_chess_sound_pack', 'arcadeum:chess:showCoordinates', 'arcadeum_chess_streamer_mode'], kind: 'localStorage', category: 'preferences', party: 'first', provider: APP, duration: persistent },

  // Analytics
  { id: 'attribution', names: ['arcadeum_attribution_v1'], kind: 'localStorage', category: 'analytics', party: 'first', provider: APP, duration: persistent },
  { id: 'posthogCookie', names: ['ph_*_posthog', '__ph_opt_in_out_*'], kind: 'cookie', category: 'analytics', party: 'third', provider: 'PostHog', duration: days(365), condition: 'posthog' },
  { id: 'posthogStorage', names: ['ph_*'], kind: 'localStorage', category: 'analytics', party: 'third', provider: 'PostHog', duration: persistent, condition: 'posthog' },
  { id: 'plausible', names: ['Plausible Analytics'], kind: 'none', category: 'analytics', party: 'third', provider: 'Plausible', duration: session, condition: 'plausible' },
  { id: 'vercelAnalytics', names: ['Vercel Web Analytics', 'Vercel Speed Insights'], kind: 'none', category: 'analytics', party: 'third', provider: 'Vercel', duration: session, condition: 'vercel' },
];

/** Returns true when `key` matches `pattern` (`*` is a wildcard). */
export function matchesStorageName(pattern: string, key: string): boolean {
  if (!pattern.includes('*')) return pattern === key;
  const parts = pattern
    .split('*')
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`^${parts.join('.*')}$`).test(key);
}

export function inventoryForCategory(
  category: ConsentCategory,
): InventoryEntry[] {
  return COOKIE_INVENTORY.filter((entry) => entry.category === category);
}
