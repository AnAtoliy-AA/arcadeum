import { describe, expect, it } from 'vitest';
import type { GameRoomSummary } from '@/shared/types/games';
import {
  isBotRoom,
  memberLabel,
  resolveRoomCta,
  resolveRoomSeats,
  seatsLeft,
} from './roomCardUtils';

const base = {
  id: 'r1',
  gameId: 'chess_v1',
  name: 'Room',
  hostId: 'u1',
  visibility: 'public',
  playerCount: 1,
  maxPlayers: 2,
  createdAt: new Date().toISOString(),
  status: 'lobby',
} as unknown as GameRoomSummary;

const room = (patch: Partial<GameRoomSummary>): GameRoomSummary => ({
  ...base,
  ...patch,
});

describe('roomCardUtils', () => {
  it('computes seats left', () => {
    expect(seatsLeft(room({ playerCount: 1, maxPlayers: 4 }))).toBe(3);
    expect(seatsLeft(room({ playerCount: 5, maxPlayers: 4 }))).toBe(0);
    expect(seatsLeft(room({ maxPlayers: null }))).toBeNull();
  });

  it('detects bot rooms', () => {
    expect(isBotRoom(room({}))).toBe(false);
    expect(isBotRoom(room({ hostId: 'bot-abc' }))).toBe(true);
    expect(isBotRoom(room({ gameOptions: { aiVsAi: true } }))).toBe(true);
  });

  it('offers join for open lobby rooms', () => {
    expect(resolveRoomCta(room({}), false)).toBe('join');
  });

  it('marks full human rooms as full', () => {
    expect(resolveRoomCta(room({ playerCount: 2 }), false)).toBe('full');
  });

  it('keeps full bot rooms joinable', () => {
    expect(
      resolveRoomCta(room({ playerCount: 2, hostId: 'bot-x' }), false),
    ).toBe('join');
  });

  it('lets participants resume in-progress rooms', () => {
    expect(resolveRoomCta(room({ status: 'in_progress' }), true)).toBe(
      'resume',
    );
  });

  it('hides actions for in-progress rooms the viewer is not in', () => {
    expect(resolveRoomCta(room({ status: 'in_progress' }), false)).toBe('none');
  });

  it('hides actions for completed rooms', () => {
    expect(resolveRoomCta(room({ status: 'completed' }), true)).toBe('none');
  });

  it('labels members', () => {
    const labels = { guest: (id: string) => `G${id}`, bot: 'Bot' };
    expect(memberLabel({ id: 'anon_abcdef' }, labels)).toBe('Gabcd');
    expect(memberLabel({ id: 'bot-1' }, labels)).toBe('Bot');
    expect(memberLabel({ id: 'u', displayName: 'Ann' }, labels)).toBe('Ann');
  });

  it('labels private members with the neutral name, never their own', () => {
    const labels = {
      guest: (id: string) => `G${id}`,
      bot: 'Bot',
      hidden: 'Private player',
    };
    expect(
      memberLabel(
        {
          id: 'u',
          displayName: 'Private player',
          username: 'kid',
          isPrivate: true,
        },
        labels,
      ),
    ).toBe('Private player');
    // Even if a stale payload still carried the real name.
    expect(
      memberLabel(
        { id: 'u', displayName: 'Kid Real', isPrivate: true },
        labels,
      ),
    ).toBe('Private player');
  });

  it('has no seats left once the game started or finished', () => {
    const open = { playerCount: 2, maxPlayers: 5 };
    expect(seatsLeft(room({ ...open, status: 'in_progress' }))).toBeNull();
    expect(seatsLeft(room({ ...open, status: 'completed' }))).toBeNull();
  });

  describe('resolveRoomSeats', () => {
    it('keeps joined/capacity for lobbies', () => {
      expect(resolveRoomSeats(room({ playerCount: 2, maxPlayers: 5 }))).toEqual(
        { kind: 'lobby', filled: 2, capacity: 5 },
      );
      expect(
        resolveRoomSeats(room({ playerCount: 1, maxPlayers: null })),
      ).toEqual({ kind: 'lobby', filled: 1, capacity: null });
    });

    it.each(['in_progress', 'completed'] as const)(
      'shows only the roster for %s rooms, ignoring lobby capacity',
      (status) => {
        expect(
          resolveRoomSeats(
            room({ status, playerCount: 2, maxPlayers: 5, startedWith: 2 }),
          ),
        ).toEqual({ kind: 'roster', players: 2 });
      },
    );

    it('prefers the roster recorded at start (bots added at start)', () => {
      expect(
        resolveRoomSeats(
          room({
            status: 'completed',
            playerCount: 1,
            maxPlayers: 5,
            startedWith: 2,
          }),
        ),
      ).toEqual({ kind: 'roster', players: 2 });
    });

    it('falls back to participants for legacy rooms, never below 2', () => {
      expect(
        resolveRoomSeats(
          room({ status: 'in_progress', playerCount: 4, maxPlayers: 8 }),
        ),
      ).toEqual({ kind: 'roster', players: 4 });
      expect(
        resolveRoomSeats(
          room({ status: 'completed', playerCount: 1, maxPlayers: 5 }),
        ),
      ).toEqual({ kind: 'roster', players: 2 });
    });
  });
});
