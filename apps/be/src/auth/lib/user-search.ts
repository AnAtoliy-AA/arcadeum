import { Types, type Model } from 'mongoose';
import type { AgePolicyService } from '../../age-policy/age-policy.service';
import { escapeRegExp } from '../../common/utils/escape-regexp';
import type { UserDocument } from '../schemas/user.schema';
import { resolveDisplayName } from '../auth-helpers';
import type { UserRole } from './types';

/** Public search row: no e-mail, role or other private field. */
export interface UserSearchResult {
  id: string;
  username: string;
  displayName: string;
  /** Present only on admin lookups. */
  email?: string;
  role?: UserRole;
}

export interface UserSearchParams {
  query: string;
  requestingUserId: string;
  limit?: number;
  includeSelf?: boolean;
  /** Admin lookups may match on and return e-mail and role. Never set from a public route. */
  adminLookup?: boolean;
}

export async function searchUsers(
  userModel: Model<UserDocument>,
  agePolicy: AgePolicyService,
  params: UserSearchParams,
): Promise<UserSearchResult[]> {
  const trimmed = params.query?.trim();
  if (!trimmed) {
    return [];
  }

  const limit = Math.min(Math.max(params.limit ?? 10, 1), 25);
  const pattern = new RegExp(escapeRegExp(trimmed), 'i');
  const orConditions: Record<string, unknown>[] = [
    { username: pattern },
    { usernameNormalized: pattern },
    { displayName: pattern },
  ];
  // E-mail is private: only admin lookups may match on it (otherwise the
  // search is an oracle that confirms which addresses have an account).
  if (params.adminLookup) {
    orConditions.push({ email: pattern });
  }
  if (Types.ObjectId.isValid(trimmed)) {
    orConditions.push({ _id: new Types.ObjectId(trimmed) });
  }

  const query: Record<string, unknown> = { $or: orConditions };
  if (!params.includeSelf) {
    query._id = { $ne: params.requestingUserId };
  }

  const users = await userModel
    .find(query)
    .select('username email usernameNormalized displayName role')
    .sort({ usernameNormalized: 1 })
    .limit(limit)
    .lean()
    .exec();

  // Accounts the age policy keeps private cannot be found by name.
  const hidden = params.adminLookup
    ? new Set<string>()
    : await agePolicy.filterHidden(
        users.map((u) => String(u._id)),
        'public_profile',
      );
  return users
    .filter(
      (user) =>
        !hidden.has(String(user._id)) ||
        String(user._id) === params.requestingUserId,
    )
    .map((user) => {
      const publicFields: UserSearchResult = {
        id: String(user._id),
        username: user.username,
        displayName: resolveDisplayName(user),
      };
      return params.adminLookup
        ? { ...publicFields, email: user.email, role: user.role ?? 'free' }
        : publicFields;
    });
}
