import { Types, type mongo } from 'mongoose';
import { DELETED_USER_LABEL } from './erasure-plan';

/** Names shorter than this are not matched by text (too many false hits). */
const MIN_NAME_LENGTH = 3;
/** Fallback label the clan-war log writes when a name is unknown. */
const GENERIC_NAMES = new Set(['player', DELETED_USER_LABEL.toLowerCase()]);

/** The names a deleted user could appear under in free-text copies. */
export function nameCandidates(
  ...raw: Array<string | null | undefined>
): string[] {
  const names = new Set<string>();
  for (const value of raw) {
    const name = typeof value === 'string' ? value.trim() : '';
    if (
      name.length >= MIN_NAME_LENGTH &&
      !GENERIC_NAMES.has(name.toLowerCase())
    ) {
      names.add(name);
    }
  }
  return [...names];
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Chess clubs keep owner, admin and member ids as strings.
 *
 * Rules (documented in docs/privacy/account-deletion.md):
 * - a plain member or admin is removed from the member and admin lists;
 * - an owner hands the club to the longest-standing admin, otherwise the
 *   longest-standing member (list order is join order), who becomes admin;
 * - a club left with nobody is deleted.
 */
export async function eraseChessClubs(
  clubs: mongo.Collection,
  userId: string,
): Promise<number> {
  const affected = await clubs
    .find({
      $or: [{ ownerId: userId }, { memberIds: userId }, { adminIds: userId }],
    })
    .toArray();

  for (const club of affected) {
    const members = asStrings(club.memberIds).filter((id) => id !== userId);
    const admins = asStrings(club.adminIds).filter((id) => id !== userId);
    if (club.ownerId === userId) {
      const successor = admins.find((id) => members.includes(id)) ?? members[0];
      if (!successor) {
        await clubs.deleteOne({ _id: club._id });
        continue;
      }
      if (!admins.includes(successor)) admins.push(successor);
      await clubs.updateOne(
        { _id: club._id },
        {
          $set: {
            ownerId: successor,
            memberIds: members,
            adminIds: admins,
            memberCount: members.length,
          },
        },
      );
      continue;
    }
    await clubs.updateOne(
      { _id: club._id },
      {
        $set: {
          memberIds: members,
          adminIds: admins,
          memberCount: members.length,
        },
      },
    );
  }
  return affected.length;
}

function asStrings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === 'string')
    : [];
}

/**
 * Clan war match logs copy player names as plain text without a user id, so
 * the only way to find them is by the name the user had. Matching is
 * deliberately broad (a same-named player is anonymised too): erasing too
 * much from a log is acceptable, leaving a name behind is not.
 */
export async function scrubClanWarNames(
  wars: mongo.Collection,
  names: string[],
): Promise<number> {
  if (names.length === 0) return 0;
  let touched = 0;
  for (const field of ['playerName', 'opponentName'] as const) {
    const res = await wars.updateMany(
      { [`matchLogs.${field}`]: { $in: names } },
      { $set: { [`matchLogs.$[entry].${field}`]: DELETED_USER_LABEL } },
      { arrayFilters: [{ [`entry.${field}`]: { $in: names } }] },
    );
    touched += res.modifiedCount;
  }
  return touched;
}

/**
 * Default room names read "<host name>'s game #3": rewrite them for rooms the
 * user hosted so the name does not outlive the account.
 */
export async function scrubHostedRoomNames(
  rooms: mongo.Collection,
  hostIds: Array<string | Types.ObjectId>,
  names: string[],
): Promise<number> {
  let touched = 0;
  for (const name of names) {
    const res = await rooms.updateMany(
      { hostId: { $in: hostIds }, name: { $regex: escapeRegex(name) } },
      [
        {
          $set: {
            name: {
              $replaceAll: {
                input: '$name',
                find: name,
                replacement: DELETED_USER_LABEL,
              },
            },
          },
        },
      ],
    );
    touched += res.modifiedCount;
  }
  return touched;
}

/** Event "most valuable player" copies the display name next to the id. */
export async function scrubEventMvp(
  events: mongo.Collection,
  userId: Types.ObjectId,
): Promise<number> {
  const res = await events.updateMany(
    { mvpUserId: userId },
    { $set: { mvpDisplayName: null } },
  );
  return res.modifiedCount;
}
