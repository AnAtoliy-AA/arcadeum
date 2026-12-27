import { PRIVATE_PLAYER_NAME } from '../../age-policy/lib/public-identity';
import { applyRoomPrivacy, personIds } from './game-rooms.privacy';
import type {
  GameRoomMemberSummary,
  GameRoomSummary,
} from './game-rooms.types';

const person = (
  id: string,
  name: string,
  isHost = false,
): GameRoomMemberSummary => ({
  id,
  displayName: name,
  username: `${name.toLowerCase()}_user`,
  email: `${name.toLowerCase()}@example.com`,
  isHost,
  role: 'premium',
  equippedAvatarId: 'avatar-1',
  equippedBadgeId: 'badge-1',
  equippedNameColorId: 'color-1',
  equippedFrameId: 'frame-1',
  equippedAuraId: 'aura-1',
  equippedBannerId: 'banner-1',
  equippedBackgroundId: 'bg-1',
});

function room(): GameRoomSummary {
  const host = person('kid', 'Kiddo', true);
  const other = person('adult', 'Alex');
  return {
    id: 'room-1',
    gameId: 'chess',
    name: "Kiddo's game #3",
    hostId: 'kid',
    visibility: 'public',
    playerCount: 2,
    maxPlayers: 4,
    startedWith: null,
    createdAt: new Date().toISOString(),
    status: 'lobby',
    host,
    members: [{ ...host }, { ...other }],
    rematchInvitedUsers: [],
    rematchDeclinedUsers: [],
    chatLogs: [
      {
        id: 'c1',
        senderId: 'kid',
        senderName: 'Kiddo',
        message: 'hi',
        scope: 'room',
        createdAt: '2026-12-27T00:00:00.000Z',
      },
      {
        id: 'c2',
        senderId: 'adult',
        senderName: 'Alex',
        message: 'hello',
        scope: 'room',
        createdAt: '2026-12-27T00:00:01.000Z',
      },
    ],
  } as unknown as GameRoomSummary;
}

const hidden = new Set(['kid']);

describe('applyRoomPrivacy (public lobby view)', () => {
  it('shows a private host as "Private player" without name, cosmetics or email', () => {
    const out = applyRoomPrivacy(room(), hidden, undefined, true);
    for (const p of [out.host!, out.members![0]]) {
      expect(p).toMatchObject({
        displayName: PRIVATE_PLAYER_NAME,
        username: null,
        email: null,
        role: null,
        equippedAvatarId: null,
        equippedFrameId: null,
        equippedBackgroundId: null,
        isPrivate: true,
      });
    }
  });

  it('rewrites the default room name and the chat names of the private player', () => {
    const out = applyRoomPrivacy(room(), hidden, undefined, true);
    expect(out.name).toBe(`${PRIVATE_PLAYER_NAME}'s game #3`);
    expect(out.chatLogs?.[0].senderName).toBe(PRIVATE_PLAYER_NAME);
    expect(out.chatLogs?.[1].senderName).toBe('Alex');
  });

  it('leaves public players untouched apart from their e-mail', () => {
    const out = applyRoomPrivacy(room(), hidden, undefined, true);
    expect(out.members![1]).toMatchObject({
      displayName: 'Alex',
      username: 'alex_user',
      equippedAvatarId: 'avatar-1',
      email: null,
    });
    expect(out.members![1].isPrivate).toBeUndefined();
  });

  it('shows people inside the room to each other', () => {
    const out = applyRoomPrivacy(room(), hidden, 'adult', true);
    expect(out.host?.displayName).toBe('Kiddo');
    expect(out.name).toBe("Kiddo's game #3");
    expect(out.chatLogs?.[0].senderName).toBe('Kiddo');
  });

  it('never hides the viewer from themselves', () => {
    const out = applyRoomPrivacy(room(), hidden, 'kid', true);
    expect(out.host?.displayName).toBe('Kiddo');
    expect(out.host?.email).toBe('kiddo@example.com');
  });
});

describe('applyRoomPrivacy (internal views)', () => {
  it('does not mask when it is not a public view (rematch and broadcasts)', () => {
    const out = applyRoomPrivacy(room(), hidden, undefined, false);
    expect(out.host?.displayName).toBe('Kiddo');
    expect(out.name).toBe("Kiddo's game #3");
  });

  it('still strips e-mail addresses of everyone but the viewer', () => {
    const out = applyRoomPrivacy(room(), new Set(), 'adult', false);
    expect(out.members![0].email).toBeNull();
    expect(out.members![1].email).toBe('alex@example.com');
  });
});

describe('personIds', () => {
  it('lists each person once', () => {
    expect(personIds(room()).sort()).toEqual(['adult', 'kid']);
  });
});
