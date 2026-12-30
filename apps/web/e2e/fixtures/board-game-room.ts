import type { Page } from '@playwright/test';
import {
  mockSession,
  mockRoomInfo,
  mockGameSocket,
  handleRoute,
} from './test-utils';

export interface BoardGameRoomOptions {
  roomId: string;
  userId: string;
  gameId: string;
  roomName: string;
  members: { userId: string; displayName: string; isHost?: boolean }[];
  /** Session state the room joins with. */
  initialState: unknown;
  /**
   * Socket events answered with a fresh session snapshot, so a keyboard move
   * can be asserted without a backend. Maps client event -> state to publish.
   */
  replies?: Record<string, unknown>;
}

function session(o: BoardGameRoomOptions, state: unknown) {
  return {
    id: `session-${o.gameId}-keyboard`,
    roomId: o.roomId,
    gameId: o.gameId,
    status: 'playing',
    state,
  };
}

/** Mocks REST + socket for a game room in the `playing` phase. */
export async function setupBoardGameRoom(
  page: Page,
  o: BoardGameRoomOptions,
): Promise<void> {
  await mockSession(page);
  await page.route('**/games/rooms/join', (route) =>
    handleRoute(route, { roomId: o.roomId }),
  );
  await page.route('**/games/*', async (route) => {
    if (route.request().resourceType() === 'document') {
      return route.continue();
    }
    return handleRoute(route, {});
  });
  await mockRoomInfo(page, {
    room: {
      id: o.roomId,
      gameId: o.gameId,
      name: o.roomName,
      status: 'playing',
      playerCount: o.members.length,
      maxPlayers: o.members.length,
    },
  });
  const handlers: Record<
    string,
    { responseEvent: string; responseData: unknown }
  > = {};
  for (const [event, state] of Object.entries(o.replies ?? {})) {
    handlers[event] = {
      responseEvent: 'games.session.snapshot',
      responseData: { roomId: o.roomId, session: session(o, state) },
    };
  }
  await mockGameSocket(page, o.roomId, o.userId, {
    gameId: o.gameId,
    handlers,
    roomJoinedPayload: {
      id: o.roomId,
      gameId: o.gameId,
      status: 'playing',
      members: o.members.map((m) => ({
        id: m.userId,
        isHost: false,
        ...m,
      })),
      session: session(o, o.initialState),
    },
  });
}
