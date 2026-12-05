import { NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import type { UserDocument } from '../schemas/user.schema';
import { levelFromXp } from '../../xp/lib/xp-level';
import type { UserRole } from './types';

export interface PublicProfile {
  id: string;
  username: string;
  displayName: string | null;
  role: UserRole;
  xp: number;
  level: number;
  prestige: number;
  equippedAvatarId: string | null;
  equippedBadgeId: string | null;
  equippedNameColorId: string | null;
  equippedFrameId: string | null;
  equippedAuraId: string | null;
  equippedBannerId: string | null;
  countryCode: string | null;
  createdAt: string | null;
  /** True when the age policy keeps this profile private. */
  isPrivate?: boolean;
}

const PUBLIC_PROFILE_FIELDS =
  'username displayName role xp prestige equippedAvatarId equippedBadgeId equippedNameColorId equippedFrameId equippedAuraId equippedBannerId countryCode createdAt';

interface PublicProfileRecord {
  _id: Types.ObjectId;
  username: string;
  displayName?: string | null;
  role?: UserRole;
  xp?: number;
  prestige?: number;
  equippedAvatarId?: string | null;
  equippedBadgeId?: string | null;
  equippedNameColorId?: string | null;
  equippedFrameId?: string | null;
  equippedAuraId?: string | null;
  equippedBannerId?: string | null;
  countryCode?: string | null;
  createdAt?: Date;
}

/** Load the public profile card of a user (404 when missing). */
export async function loadPublicProfile(
  userModel: Model<UserDocument>,
  userId: string,
): Promise<PublicProfile> {
  if (!Types.ObjectId.isValid(userId)) {
    throw new NotFoundException('User not found');
  }
  const doc = await userModel
    .findById(userId)
    .select(PUBLIC_PROFILE_FIELDS)
    .lean<PublicProfileRecord>();
  if (!doc) {
    throw new NotFoundException('User not found');
  }
  const xp = doc.xp ?? 0;
  return {
    id: String(doc._id),
    username: doc.username,
    displayName: doc.displayName ?? null,
    role: doc.role ?? 'free',
    xp,
    level: levelFromXp(xp),
    prestige: doc.prestige ?? 0,
    equippedAvatarId: doc.equippedAvatarId ?? null,
    equippedBadgeId: doc.equippedBadgeId ?? null,
    equippedNameColorId: doc.equippedNameColorId ?? null,
    equippedFrameId: doc.equippedFrameId ?? null,
    equippedAuraId: doc.equippedAuraId ?? null,
    equippedBannerId: doc.equippedBannerId ?? null,
    countryCode: doc.countryCode ?? null,
    createdAt: doc.createdAt?.toISOString() ?? null,
  };
}

/**
 * Age policy (privacy by default for minors and not-yet-declared
 * accounts): keep only what other players already see in a game room.
 */
export function toPrivateProfile(profile: PublicProfile): PublicProfile {
  return {
    ...profile,
    xp: 0,
    level: 1,
    prestige: 0,
    equippedBadgeId: null,
    equippedNameColorId: null,
    equippedAuraId: null,
    equippedBannerId: null,
    countryCode: null,
    createdAt: null,
    isPrivate: true,
  };
}
