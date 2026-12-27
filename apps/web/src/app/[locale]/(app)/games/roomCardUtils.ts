import { GAME_ROOM_STATUS, type GameRoomSummary } from '@/shared/types/games';

export interface MemberLike {
  id: string;
  displayName?: string | null;
  username?: string | null;
  email?: string | null;
  /** Age policy keeps this player private from non-participants. */
  isPrivate?: boolean;
}

export const isBotId = (id: string) => id.startsWith('bot-');
export const isAnonId = (id: string) => id.startsWith('anon_');

/** True when the room is a bot room: bot host, bot member, or AI vs AI. */
export function isBotRoom(room: GameRoomSummary): boolean {
  return (
    room.gameOptions?.aiVsAi === true ||
    isBotId(room.hostId) ||
    room.members?.some((m) => isBotId(m.id)) === true
  );
}

export function seatsLeft(room: GameRoomSummary): number | null {
  if (room.status !== GAME_ROOM_STATUS.LOBBY) return null;
  if (!room.maxPlayers) return null;
  return Math.max(0, room.maxPlayers - room.playerCount);
}

/** A match cannot start with fewer players than this (every game needs 2+). */
const MIN_STARTED_ROSTER = 2;

export type RoomSeats =
  | { kind: 'lobby'; filled: number; capacity: number | null }
  | { kind: 'roster'; players: number };

/**
 * What the seat counter shows. Lobbies show "joined / capacity" with open
 * seats; started, finished and cancelled rooms show only the real roster,
 * because the lobby capacity no longer means anything once play begins.
 * `startedWith` is recorded by the server at start (it includes bots added at
 * start); older rooms fall back to the participant count.
 */
export function resolveRoomSeats(room: GameRoomSummary): RoomSeats {
  if (room.status === GAME_ROOM_STATUS.LOBBY) {
    return {
      kind: 'lobby',
      filled: room.playerCount,
      capacity: room.maxPlayers ?? null,
    };
  }
  const recorded = room.startedWith;
  const players =
    typeof recorded === 'number' && recorded > 0
      ? recorded
      : Math.max(room.playerCount, MIN_STARTED_ROSTER);
  return { kind: 'roster', players };
}

export type RoomCta = 'join' | 'resume' | 'full' | 'none';

/**
 * Decide the primary call to action. Bot rooms in the lobby stay joinable
 * (the room page resolves seat takeover), so they are never shown as full.
 */
export function resolveRoomCta(
  room: GameRoomSummary,
  isParticipant: boolean,
): RoomCta {
  if (room.status === GAME_ROOM_STATUS.COMPLETED) return 'none';
  if (isParticipant) {
    return room.status === GAME_ROOM_STATUS.LOBBY ? 'join' : 'resume';
  }
  if (room.status !== GAME_ROOM_STATUS.LOBBY) return 'none';
  if (isBotRoom(room)) return 'join';
  return seatsLeft(room) === 0 ? 'full' : 'join';
}

export function memberLabel(
  member: MemberLike,
  labels: { guest: (id: string) => string; bot: string; hidden?: string },
): string {
  if (member.isPrivate && labels.hidden) return labels.hidden;
  const name = member.displayName?.trim();
  if (name && !name.startsWith('anon_')) return name;
  if (isAnonId(member.id)) return labels.guest(member.id.slice(5, 9));
  if (isBotId(member.id)) return labels.bot;
  return member.username ?? member.email ?? member.id;
}
