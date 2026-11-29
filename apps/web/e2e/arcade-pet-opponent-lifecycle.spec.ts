import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  test,
  mockSession,
  navigateTo,
  mockRoomInfo,
  MOCK_OBJECT_ID,
  mockGameSocket,
} from './fixtures/test-utils';
import { seedPetCollection } from './fixtures/arcade-pet-seed';
import { routes } from '../src/shared/config/routes';

/**
 * Regression: an opponent's pet kept walking on the viewer's screen after the
 * game finished and after leaving the room, because the global pet stage read
 * the (intentionally retained) last room from the game store.
 */
const ROOM_ID = '507f191e810c19729de860aa';
const OPPONENT_ID = '507f191e810c19729de860e2';

const members = [
  { id: MOCK_OBJECT_ID, displayName: 'Test User', isHost: true },
  { id: OPPONENT_ID, displayName: 'Rival', isHost: false },
];

const remotePet = (page: Page) =>
  page.getByTestId('arcade-pet-remote-screen-pet');

async function setRoomStatus(page: Page, status: string) {
  await page.evaluate(
    ({ status, roomId, members }) => {
      const win = window as unknown as Record<string, unknown>;
      const store = win.__ZUSTAND_GAME_STORE__ as
        | {
            getState: () => { room: Record<string, unknown> | null };
            setState: (s: Record<string, unknown>) => void;
          }
        | undefined;
      const room = store?.getState().room ?? {
        id: roomId,
        gameId: 'chess_v1',
        name: 'Duel',
        hostId: members[0].id,
        visibility: 'public',
        playerCount: 2,
        maxPlayers: 2,
        createdAt: new Date().toISOString(),
      };
      store?.setState({ room: { ...room, status, members } });
    },
    { status, roomId: ROOM_ID, members },
  );
}

test.describe('Arcade pet: opponent pet lifecycle', () => {
  test.beforeEach(async ({ page }) => {
    await mockSession(page);
    await seedPetCollection(page, {
      pets: [
        {
          id: 'owner-pet-1',
          name: 'PixelBuddy',
          species: 'cyber_cat',
          stage: 'adult',
          theme: 'cyberpunk',
          hunger: 80,
          happiness: 90,
          level: 3,
        },
      ],
      activePetId: 'owner-pet-1',
      gemBalance: 300,
      adoptionCount: 1,
    });
    await mockGameSocket(page, ROOM_ID, MOCK_OBJECT_ID);
    await mockRoomInfo(page, {
      room: {
        id: ROOM_ID,
        status: 'in_progress',
        visibility: 'public',
        members,
      },
    });
  });

  test('opponent pet leaves when the game is over; own pet stays', async ({
    page,
  }) => {
    await navigateTo(page, routes.gameRoom(ROOM_ID));
    // An in-progress mocked room has no game session, so the board stays on
    // "Game is loading..."; wait on the room data + pet stage instead.
    await expect(page.getByTestId('arcade-pet-social-stage')).toBeVisible();
    await setRoomStatus(page, 'in_progress');

    await expect(remotePet(page)).toBeVisible();

    await setRoomStatus(page, 'completed');

    await expect(remotePet(page)).toHaveCount(0);
    await expect(page.getByTestId('arcade-pet-local-screen-pet')).toBeVisible();
  });

  test('a stale room in the store never shows the opponent pet on other pages', async ({
    page,
  }) => {
    await navigateTo(page, '/en/games');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByTestId('arcade-pet-local-screen-pet')).toBeVisible();

    // Simulate the store keeping the last active room after leaving it.
    await setRoomStatus(page, 'in_progress');

    await expect(remotePet(page)).toHaveCount(0);
  });
});
