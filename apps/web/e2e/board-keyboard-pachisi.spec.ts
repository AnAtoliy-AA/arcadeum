import { expect } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';
import { setupBoardGameRoom } from './fixtures/board-game-room';

const ROOM_ID = '507f1f77bcf86cd799439081';
const ME = '507f191e810c19729de860ea';
const OPP = '507f191e810c19729de860eb';

const yard = () => [0, 1, 2, 3].map((id) => ({ id, progress: -1 }));

function state(myTokens: { id: number; progress: number }[], moving: boolean) {
  return {
    phase: moving ? 'move' : 'roll',
    options: { theme: 'adventure', variant: 'adventure', mode: 'standard' },
    seats: { [ME]: 0, [OPP]: 2 },
    tokens: { [ME]: myTokens, [OPP]: yard() },
    die: moving ? 6 : null,
    lastDie: moving ? null : 6,
    lastRollerId: moving ? null : ME,
    consecutiveSixes: moving ? 1 : 0,
    currentTurnIndex: moving ? 0 : 1,
    playerOrder: [ME, OPP],
    players: [
      { playerId: ME, seat: 0, color: 'red', alive: true },
      { playerId: OPP, seat: 2, color: 'yellow', alive: true },
    ],
    winnerId: null,
    winnerIds: [],
    isDraw: false,
    logs: [],
  };
}

test.describe('Pachisi keyboard and screen reader play', () => {
  test('moves a token out of the yard with the keyboard', async ({ page }) => {
    await setupBoardGameRoom(page, {
      roomId: ROOM_ID,
      userId: ME,
      gameId: 'pachisi_v1',
      roomName: 'Keyboard Pachisi',
      members: [
        { userId: ME, displayName: 'Tester', isHost: true },
        { userId: OPP, displayName: 'Opponent' },
      ],
      initialState: state(yard(), true),
      replies: {
        'pachisi.session.move': state(
          [{ id: 0, progress: 0 }, ...yard().slice(1)],
          false,
        ),
      },
    });
    await navigateTo(page, `/rooms/${ROOM_ID}`);
    const token = page.getByTestId('yard-token-0-0');
    await expect(token).toBeVisible();
    await expect(token).toHaveAttribute('data-movable', 'true');

    // A movable token is a named button with a visible focus ring.
    await expect(token).toHaveAttribute('aria-label', /.+/);
    await token.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(token).toBeFocused();
    await expect(token).toHaveCSS('outline-style', 'solid');

    // Enter moves it (Space on a focused button must not pass the turn).
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-movable="true"]')).toHaveCount(0);
  });
});
