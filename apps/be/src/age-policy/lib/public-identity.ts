/**
 * Neutral identity shown in public lists (leaderboards, search, brackets,
 * room lists) for accounts the age policy keeps private. The English text is
 * a fallback only: clients receive `isPrivate: true` and show their own
 * localized label ("Private player") with a silhouette instead of an avatar.
 */
export const PRIVATE_PLAYER_NAME = 'Private player';

/** Cosmetic and identity fields every public row must blank for a private account. */
export const PRIVATE_COSMETICS = {
  equippedAvatarId: null,
  equippedBadgeId: null,
  equippedNameColorId: null,
  equippedFrameId: null,
  equippedAuraId: null,
  equippedBannerId: null,
  avatarUrl: undefined,
  countryCode: undefined,
  role: null,
} as const;
