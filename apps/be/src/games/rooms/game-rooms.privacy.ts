import { PRIVATE_PLAYER_NAME } from '../../age-policy/lib/public-identity';
import type {
  GameRoomMemberSummary,
  GameRoomSummary,
} from './game-rooms.types';

/** Every person entry of a summary, so one rule covers host, members and rematch lists. */
function people(summary: GameRoomSummary): GameRoomMemberSummary[] {
  return [
    ...(summary.host ? [summary.host] : []),
    ...(summary.members ?? []),
    ...(summary.rematchInvitedUsers ?? []),
    ...(summary.rematchDeclinedUsers ?? []),
  ];
}

export function personIds(summary: GameRoomSummary): string[] {
  return [...new Set(people(summary).map((p) => p.id))];
}

/**
 * Sanitises a room summary for the person looking at it:
 * - e-mail addresses are only ever returned for the viewer themselves;
 * - on public views (lobby list, room and invite lookups, `publicView`) and
 *   for viewers who are not in the room, the accounts the age policy keeps
 *   private show as the neutral "Private player" without username,
 *   cosmetics or chat names. Players inside the room see each other, as
 *   they always did, and internal broadcasts (no `publicView`) are never
 *   masked.
 * Mutates and returns the summary (it was just built for this response).
 */
export function applyRoomPrivacy(
  summary: GameRoomSummary,
  hidden: ReadonlySet<string>,
  viewerId?: string,
  publicView = false,
): GameRoomSummary {
  const viewerInRoom =
    !!viewerId &&
    (summary.hostId === viewerId ||
      (summary.members ?? []).some((m) => m.id === viewerId));

  const realNames = new Set<string>();
  for (const person of people(summary)) {
    if (person.id !== viewerId) person.email = null;
    if (
      !publicView ||
      viewerInRoom ||
      person.id === viewerId ||
      !hidden.has(person.id)
    ) {
      continue;
    }
    for (const name of [person.displayName, person.username]) {
      if (name?.trim()) realNames.add(name.trim());
    }
    person.displayName = PRIVATE_PLAYER_NAME;
    person.username = null;
    person.role = null;
    person.equippedAvatarId = null;
    person.equippedBadgeId = null;
    person.equippedNameColorId = null;
    person.equippedFrameId = null;
    person.equippedAuraId = null;
    person.equippedBannerId = null;
    person.equippedBackgroundId = null;
    person.isPrivate = true;
  }

  if (!publicView || viewerInRoom || hidden.size === 0) return summary;

  // Default room names read "<host>'s game #3".
  if (hidden.has(summary.hostId) && summary.hostId !== viewerId) {
    for (const name of realNames) {
      summary.name = summary.name.split(name).join(PRIVATE_PLAYER_NAME);
    }
  }
  if (summary.chatLogs) {
    summary.chatLogs = summary.chatLogs.map((log) =>
      hidden.has(log.senderId) && log.senderId !== viewerId
        ? { ...log, senderName: PRIVATE_PLAYER_NAME }
        : log,
    );
  }
  return summary;
}
