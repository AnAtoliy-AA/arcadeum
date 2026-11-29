import { describe, it, expect } from 'vitest';
import type { GameRoomSummary } from '@/shared/types/games';
import { isRoomPath, selectVisitingOpponent } from './arcade-pet-opponent';

const room = (overrides: Partial<GameRoomSummary> = {}): GameRoomSummary => ({
  id: 'room-1',
  gameId: 'chess_v1',
  name: 'Duel',
  hostId: 'a',
  visibility: 'public',
  playerCount: 2,
  maxPlayers: 2,
  createdAt: '2026-01-01T00:00:00.000Z',
  status: 'in_progress',
  members: [
    { id: 'a', displayName: 'Alice', isHost: true },
    { id: 'b', displayName: 'Bob', isHost: false },
  ],
  ...overrides,
});

describe('isRoomPath', () => {
  it('matches the room page with or without locale and sub-paths', () => {
    expect(isRoomPath('/rooms/room-1', 'room-1')).toBe(true);
    expect(isRoomPath('/en/rooms/room-1', 'room-1')).toBe(true);
    expect(isRoomPath('/ru/rooms/room-1/', 'room-1')).toBe(true);
  });

  it('matches localized room slugs', () => {
    expect(isRoomPath('/fr/salons/room-1', 'room-1')).toBe(true);
    expect(isRoomPath('/es/salas/room-1', 'room-1')).toBe(true);
    expect(isRoomPath('/ru/komnaty/room-1', 'room-1')).toBe(true);
    expect(isRoomPath('/by/pakoi/room-1', 'room-1')).toBe(true);
    expect(isRoomPath('/fr/jeux/room-1', 'room-1')).toBe(false);
  });

  it('rejects other pages, other rooms and prefixes of the id', () => {
    expect(isRoomPath('/en/games', 'room-1')).toBe(false);
    expect(isRoomPath('/en/rooms/room-2', 'room-1')).toBe(false);
    expect(isRoomPath('/en/rooms/room-10', 'room-1')).toBe(false);
    expect(isRoomPath(null, 'room-1')).toBe(false);
    expect(isRoomPath('/en/rooms/room-1', '')).toBe(false);
  });
});

describe('selectVisitingOpponent', () => {
  const pathname = '/en/rooms/room-1';

  it('returns the other member during an active game on the room page', () => {
    expect(
      selectVisitingOpponent({ room: room(), viewerId: 'a', pathname })?.id,
    ).toBe('b');
  });

  it('returns null once the game is completed', () => {
    expect(
      selectVisitingOpponent({
        room: room({ status: 'completed' }),
        viewerId: 'a',
        pathname,
      }),
    ).toBeNull();
  });

  it('returns null after navigating away from the room', () => {
    expect(
      selectVisitingOpponent({
        room: room(),
        viewerId: 'a',
        pathname: '/en/games',
      }),
    ).toBeNull();
  });

  it('returns null when the opponent left the room', () => {
    expect(
      selectVisitingOpponent({
        room: room({ members: [{ id: 'a', displayName: 'A', isHost: true }] }),
        viewerId: 'a',
        pathname,
      }),
    ).toBeNull();
  });

  it('returns null without a room or viewer', () => {
    expect(
      selectVisitingOpponent({ room: null, viewerId: 'a', pathname }),
    ).toBeNull();
    expect(
      selectVisitingOpponent({ room: room(), viewerId: null, pathname }),
    ).toBeNull();
  });

  it('gives spectators a player pet only while the game is active', () => {
    expect(
      selectVisitingOpponent({ room: room(), viewerId: 'spec', pathname })?.id,
    ).toBe('a');
    expect(
      selectVisitingOpponent({
        room: room({ status: 'completed' }),
        viewerId: 'spec',
        pathname,
      }),
    ).toBeNull();
  });
});
