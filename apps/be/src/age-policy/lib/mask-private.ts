import type { AgePolicyService } from '../age-policy.service';
import { PRIVATE_PLAYER_NAME } from './public-identity';

/** Identity fields a public row may carry. All are optional on purpose. */
export interface MaskableIdentity {
  username?: string | null;
  displayName?: string | null;
  isPrivate?: boolean;
}

const COSMETIC_KEYS = [
  'equippedAvatarId',
  'equippedBadgeId',
  'equippedNameColorId',
  'equippedFrameId',
  'equippedAuraId',
  'equippedBannerId',
  'equippedBackgroundId',
  'avatarUrl',
  'countryCode',
] as const;

/** One private row: neutral name, no cosmetics, `isPrivate: true`. */
export function toPrivateIdentity<T extends MaskableIdentity>(row: T): T {
  const masked: Record<string, unknown> = {
    ...(row as Record<string, unknown>),
    username: PRIVATE_PLAYER_NAME,
    isPrivate: true,
  };
  if ('displayName' in row) masked.displayName = null;
  for (const key of COSMETIC_KEYS) {
    if (key in row) masked[key] = null;
  }
  // `masked` is T with only identity keys overwritten, so the cast is safe.
  return masked as T;
}

/**
 * Masks the rows whose account the age policy keeps out of public view
 * (minors, undeclared accounts under `restricted`). The viewer always sees
 * their own row. Guests, bots and ids without an account are never masked.
 */
export async function maskPrivateRows<T extends MaskableIdentity>(
  rows: T[],
  idOf: (row: T) => string | null | undefined,
  agePolicy: AgePolicyService | undefined,
  viewerId?: string,
): Promise<T[]> {
  if (!agePolicy || rows.length === 0) return rows;
  const ids = rows.map(idOf).filter((id): id is string => !!id);
  const hidden = await agePolicy.filterHidden(ids);
  if (hidden.size === 0) return rows;
  return rows.map((row) => {
    const id = idOf(row);
    return id && id !== viewerId && hidden.has(id)
      ? toPrivateIdentity(row)
      : row;
  });
}
