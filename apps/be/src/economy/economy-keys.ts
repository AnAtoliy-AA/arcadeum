/**
 * Registry of all runtime-tunable economy values.
 *
 * Each key has an env-var name (used as the fallback when no DB override
 * exists) and a code-level default (used when neither DB nor env is set).
 * Adding a new knob is a single entry in this map.
 */
export const ECONOMY_KEYS_CONFIG = {
  game_win_coin_reward: { env: 'GAME_WIN_COIN_REWARD', default: 50 },
  gem_to_coin_rate: { env: 'GEM_TO_COIN_RATE', default: 100 },
  referral_reward_coins_per: {
    env: 'REFERRAL_REWARD_COINS_PER',
    default: 50,
  },
  referral_tier_1_bonus_coins: {
    env: 'REFERRAL_TIER_1_BONUS_COINS',
    default: 100,
  },
  referral_tier_2_bonus_coins: {
    env: 'REFERRAL_TIER_2_BONUS_COINS',
    default: 200,
  },
  referral_tier_3_bonus_coins: {
    env: 'REFERRAL_TIER_3_BONUS_COINS',
    default: 500,
  },
  // Growth: small inviter reward when a challenged friend finishes a game.
  challenge_inviter_reward_coins: {
    env: 'CHALLENGE_INVITER_REWARD_COINS',
    default: 20,
  },
  challenge_inviter_daily_cap_coins: {
    env: 'CHALLENGE_INVITER_DAILY_CAP_COINS',
    default: 100,
  },
  daily_reward_day_1: { env: 'DAILY_REWARD_DAY_1', default: 10 },
  daily_reward_day_2: { env: 'DAILY_REWARD_DAY_2', default: 20 },
  daily_reward_day_3: { env: 'DAILY_REWARD_DAY_3', default: 35 },
  daily_reward_day_4: { env: 'DAILY_REWARD_DAY_4', default: 55 },
  daily_reward_day_5: { env: 'DAILY_REWARD_DAY_5', default: 80 },
  daily_reward_day_6: { env: 'DAILY_REWARD_DAY_6', default: 110 },
  daily_reward_day_7: { env: 'DAILY_REWARD_DAY_7', default: 150 },
  daily_reward_day_7_bonus_gems: {
    env: 'DAILY_REWARD_DAY_7_BONUS_GEMS',
    default: 1,
  },
  shop_allow_gems: { env: 'SHOP_ALLOW_GEMS', default: 1 },
  shop_allow_arcadeum: { env: 'SHOP_ALLOW_ARCADEUM', default: 1 },
  gems_allow_arcadeum: { env: 'GEMS_ALLOW_ARCADEUM', default: 1 },
  gem_to_usd_rate: { env: 'GEM_TO_USD_RATE', default: 0.1 },
  arcadeum_discount_percent: { env: 'ARCADEUM_DISCOUNT_PERCENT', default: 0 },
  geo_block_enabled: { env: 'GEO_BLOCK_ENABLED', default: 0 },
  vpn_detection_enabled: { env: 'VPN_DETECTION_ENABLED', default: 0 },
  // Compliance switches (owner decisions; see docs/legal/payments-compliance.md).
  sanctions_block_enabled: { env: 'SANCTIONS_BLOCK_ENABLED', default: 1 },
  geo_block_fail_closed: { env: 'GEO_BLOCK_FAIL_CLOSED', default: 0 },
  gem_to_coin_conversion_enabled: {
    env: 'GEM_TO_COIN_CONVERSION_ENABLED',
    default: 1,
  },
  paid_tournament_entry_enabled: {
    env: 'PAID_TOURNAMENT_ENTRY_ENABLED',
    default: 1,
  },
  signup_reward_coins: { env: 'SIGNUP_REWARD_COINS', default: 0 },
  signup_reward_gems: { env: 'SIGNUP_REWARD_GEMS', default: 0 },
  social_reward_gems: { env: 'SOCIAL_REWARD_GEMS', default: 1 },
  stockfish_deep_analysis: { env: 'STOCKFISH_DEEP_ANALYSIS', default: 0 },
  streak_freeze_price_coins: {
    env: 'STREAK_FREEZE_PRICE_COINS',
    default: 100,
  },
  cleanup_session_state_days: {
    env: 'CLEANUP_SESSION_STATE_DAYS',
    default: 7,
  },
  cleanup_session_delete_days: {
    env: 'CLEANUP_SESSION_DELETE_DAYS',
    default: 90,
  },
  cleanup_room_delete_days: { env: 'CLEANUP_ROOM_DELETE_DAYS', default: 90 },
  cleanup_message_delete_days: {
    env: 'CLEANUP_MESSAGE_DELETE_DAYS',
    default: 30,
  },
  cleanup_anon_room_delete_days: {
    env: 'CLEANUP_ANON_ROOM_DELETE_DAYS',
    default: 1,
  },
  // Privacy / data rights (owner decision: grace period length).
  account_deletion_grace_days: {
    env: 'ACCOUNT_DELETION_GRACE_DAYS',
    default: 14,
  },
  // How recent a fresh sign-in must be to confirm deletion without a password.
  account_deletion_reauth_window_minutes: {
    env: 'ACCOUNT_DELETION_REAUTH_WINDOW_MINUTES',
    default: 15,
  },
  // Hours an export download link stays valid before the file is deleted.
  data_export_link_ttl_hours: {
    env: 'DATA_EXPORT_LINK_TTL_HOURS',
    default: 48,
  },
  // Minimum hours between two export requests from the same user.
  // Data retention (owner decisions; 0 disables a rule).
  retention_guest_data_days: { env: 'RETENTION_GUEST_DATA_DAYS', default: 30 },
  retention_refresh_token_grace_days: {
    env: 'RETENTION_REFRESH_TOKEN_GRACE_DAYS',
    default: 7,
  },
  retention_engagement_event_days: {
    env: 'RETENTION_ENGAGEMENT_EVENT_DAYS',
    default: 395,
  },
  retention_support_contact_days: {
    env: 'RETENTION_SUPPORT_CONTACT_DAYS',
    default: 730,
  },
  retention_payment_records_days: {
    env: 'RETENTION_PAYMENT_RECORDS_DAYS',
    default: 3650,
  },
  retention_inactive_account_days: {
    env: 'RETENTION_INACTIVE_ACCOUNT_DAYS',
    default: 0,
  },
  data_export_cooldown_hours: {
    env: 'DATA_EXPORT_COOLDOWN_HOURS',
    default: 24,
  },
} as const;

export type EconomyKey = keyof typeof ECONOMY_KEYS_CONFIG;

export const ECONOMY_KEYS = Object.keys(
  ECONOMY_KEYS_CONFIG,
) as readonly EconomyKey[];

export function isEconomyKey(key: string): key is EconomyKey {
  return (ECONOMY_KEYS as readonly string[]).includes(key);
}
