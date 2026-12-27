import { expect } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';
import { setupBoardGameRoom } from './fixtures/board-game-room';

const ROOM_ID = '507f1f77bcf86cd799439041';
const ME = '507f191e810c19729de860ea';
const BOT = 'bot-checkers-1';

type Piece = { playerId: string; type: 'man' | 'king' } | null;

function board(light: [number, number][], dark: [number, number][]): Piece[][] {
  const b: Piece[][] = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null),
  );
  light.forEach(([r, c]) => (b[r][c] = { playerId: ME, type: 'man' }));
  dark.forEach(([r, c]) => (b[r][c] = { playerId: BOT, type: 'man' }));
  return b;
}

function state(b: Piece[][], turn: number) {
  return {
    phase: 'playing',
    options: {
      theme: 'adventure',
      variant: 'adventure',
      mode: 'american',
      forcedCaptures: true,
      backwardCaptures: false,
    },
    board: b,
    currentTurnIndex: turn,
    playerOrder: [ME, BOT],
    players: [
      { playerId: ME, color: 'light', alive: true, piecesRemaining: 2 },
      { playerId: BOT, color: 'dark', alive: true, piecesRemaining: 2 },
    ],
    winnerId: null,
    isDraw: false,
    forcedCaptureChain: null,
    logs: [],
  };
}

test.describe('Checkers keyboard and screen reader play', () => {
  test('selects and moves a piece with the keyboard and hears the move', async ({
    page,
  }) => {
    const start = state(
      board(
        [
          [5, 0],
          [6, 1],
        ],
        [
          [0, 1],
          [1, 2],
        ],
      ),
      0,
    );
    const after = state(
      board(
        [
          [4, 1],
          [6, 1],
        ],
        [
          [0, 1],
          [1, 2],
        ],
      ),
      1,
    );
    await setupBoardGameRoom(page, {
      roomId: ROOM_ID,
      userId: ME,
      gameId: 'checkers_v1',
      roomName: 'Keyboard Checkers',
      members: [
        { userId: ME, displayName: 'Tester', isHost: true },
        { userId: BOT, displayName: 'Bot' },
      ],
      initialState: start,
      replies: { 'checkers.session.move_piece': after },
    });
    await navigateTo(page, `/rooms/${ROOM_ID}`);
    const grid = page.getByTestId('checkers-board');
    await expect(page.getByTestId('checkers-cell-5-0')).toBeVisible();

    // The board is browsable and the cells are named.
    await grid.focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowDown');
    const a3 = page.getByTestId('checkers-cell-5-0');
    await expect(a3).toBeFocused();
    await expect(a3).toHaveCSS('outline-style', 'solid');
    await expect(a3).toHaveAttribute('aria-label', /a3, light man/);

    await page.keyboard.press('Enter');
    await expect(a3).toHaveAttribute('aria-label', /selected/);
    await page.keyboard.press('Escape');
    await expect(a3).not.toHaveAttribute('aria-label', /selected/);
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('checkers-cell-4-1')).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page.getByTestId('checkers-cell-4-1')).toHaveAttribute(
      'aria-label',
      /light man/,
    );
    await expect(page.getByTestId('a11y-live-region')).toContainText(
      /moved a3 to b4/,
    );
  });
});
