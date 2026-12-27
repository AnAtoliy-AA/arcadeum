/**
 * Shared types and interfaces for the auth module.
 */

/**
 * OIDC discovery document shape.
 */
export interface OidcDiscoveryDoc {
  token_endpoint?: string;
}

/**
 * OAuth token exchange response.
 */
export interface OAuthTokenResponse {
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
  tokenType?: string;
  scope?: string;
  expiresIn?: number;
}

/**
 * Available user roles.
 */
export const USER_ROLES = [
  'free',
  'premium',
  'vip',
  'supporter',
  'moderator',
  'tester',
  'developer',
  'admin',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

/**
 * Public user profile returned from auth operations.
 */
export interface AuthUserProfile {
  id: string;
  email: string;
  username: string;
  displayName: string;
  createdAt?: Date;
  role: UserRole;
  /** Total XP earned across all seasons. */
  xp: number;
  /** Level derived from total XP. */
  level: number;
  /** Number of times the player has prestiged. */
  prestige: number;
  /** Currently-equipped avatar item id, or null. */
  equippedAvatarId?: string | null;
  /** Currently-equipped badge item id, or null. */
  equippedBadgeId?: string | null;
  /** Currently-equipped name-color item id, or null. */
  equippedNameColorId?: string | null;
  /** Currently-equipped frame item id, or null. */
  equippedFrameId?: string | null;
  /** Currently-equipped aura item id, or null. */
  equippedAuraId?: string | null;
  /** Currently-equipped banner item id, or null. */
  equippedBannerId?: string | null;
  /** Currently-equipped game-skin item id, or null. */
  equippedGameSkinId?: string | null;
  /** Currently-equipped avatar-background item id, or null. */
  equippedBackgroundId?: string | null;
}

/**
 * Google-specific user profile from OAuth.
 */
export interface GoogleUserProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  name?: string;
  audience?: string;
}

/**
 * Apple-specific user profile from OAuth.
 */
export interface AppleUserProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  name?: string;
  audience?: string;
}

/**
 * Discord-specific user profile from OAuth.
 */
export interface DiscordUserProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  username?: string;
  avatar?: string;
  discriminator?: string;
}

/**
 * Generic OAuth user profile.
 */
export type OAuthUserProfile =
  GoogleUserProfile | AppleUserProfile | DiscordUserProfile;

/**
 * Full auth response with tokens and user profile.
 */
export interface AuthTokensResponse {
  accessToken: string;
  accessTokenExpiresAt: Date | null;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
  user: AuthUserProfile;
  /** Banned account: restricted session (appeal only), no refresh token. */
  restricted?: boolean;
}

/**
 * OAuth web client configuration.
 */
export interface WebClientConfig {
  id: string;
  secret: string;
  redirectUris: string[];
  allowedOrigins: string[];
}

/**
 * Parsed redirect URI entry.
 */
export interface ParsedRedirectEntry {
  exact?: string;
  origin?: string;
}

/**
 * Issued refresh token result.
 */
export interface IssuedRefreshToken {
  token: string;
  expiresAt: Date;
  id: string;
}
