import {
  GAME_ROOM_STATUS,
  type GameRoomMemberSummary,
  type GameRoomSummary,
} from '@/shared/types/games';
import { LOCALE_SLUGS, SUPPORTED_LOCALES } from '@/shared/config/locale-slugs';

const ROOM_SLUGS = new Set<string>([
  'rooms',
  ...SUPPORTED_LOCALES.map((locale) => LOCALE_SLUGS[locale].rooms),
]);

/**
 * Returns true when `pathname` is the page of the room with `roomId`
 * (`/<locale>/<rooms slug>/<id>`; the rooms slug is localized, e.g.
 * `/fr/salons/<id>`), with or without the locale prefix and sub-paths.
 */
export function isRoomPath(
  pathname: string | null | undefined,
  roomId: string,
): boolean {
  if (!pathname || !roomId) return false;
  const segments = pathname.split('/').filter(Boolean);
  return segments.some(
    (segment, i) => ROOM_SLUGS.has(segment) && segments[i + 1] === roomId,
  );
}

/**
 * Decides whose pet (if any) visits the viewer's screen.
 *
 * The companion stage is mounted globally, while `useGameStore.room` is
 * intentionally kept after the room socket disconnects (to avoid flicker on
 * reconnects). So the room in the store can be stale: a finished game, or a
 * room the viewer already navigated away from. Rules:
 *  - only while the viewer is on that room's page;
 *  - only while the game is not over (status !== completed);
 *  - only for a member still listed in the room who is not the viewer
 *    (spectators see the same rule: a current player's pet).
 */
export function selectVisitingOpponent({
  room,
  viewerId,
  pathname,
}: {
  room: GameRoomSummary | null | undefined;
  viewerId: string | null | undefined;
  pathname: string | null | undefined;
}): GameRoomMemberSummary | null {
  if (!room || !viewerId) return null;
  if (room.status === GAME_ROOM_STATUS.COMPLETED) return null;
  if (!isRoomPath(pathname, room.id)) return null;
  return room.members?.find((m) => m.id && m.id !== viewerId) ?? null;
}
