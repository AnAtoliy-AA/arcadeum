import { expect } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';
import { setupBoardGameRoom } from './fixtures/board-game-room';

const ROOM_ID = '507f1f77bcf86cd799439061';
const ME = '507f191e810c19729de860ea';
const BOT = 'bot-go-1';
const SIZE = 9;

type Stone = 'black' | 'white' | null;

function board(stones: Record<string, Stone> = {}): Stone[][] {
  const b: Stone[][] = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => null),
  );
  for (const [key, v] of Object.entries(stones)) {
    const [r, c] = key.split(',').map(Number);
    b[r][c] = v;
  }
  return b;
}

function state(b: Stone[][], turn: number, lastMove: unknown = null) {
  return {
    phase: 'playing',
    options: { theme: 'classic', variant: 'classic', boardSize: SIZE },
    boardSize: SIZE,
    board: b,
    players: [
      { playerId: ME, color: 'black', alive: true },
      { playerId: BOT, color: 'white', alive: true },
    ],
    captures: { black: 0, white: 0 },
    consecutivePasses: 0,
    koPoint: null,
    lastMove,
    playerOrder: [ME, BOT],
    currentTurnIndex: turn,
    winnerId: null,
    isDraw: false,
    scores: null,
    logs: [],
  };
}

test.describe('Go keyboard and screen reader play', () => {
  test('places a stone with the keyboard and hears the move', async ({
    page,
  }) => {
    await setupBoardGameRoom(page, {
      roomId: ROOM_ID,
      userId: ME,
      gameId: 'go_v1',
      roomName: 'Keyboard Go',
      members: [
        { userId: ME, displayName: 'Tester', isHost: true },
        { userId: BOT, displayName: 'Bot' },
      ],
      initialState: state(board({ '0,0': 'white' }), 0),
      replies: {
        'go.session.place_stone': state(
          board({ '0,0': 'white', '2,2': 'black' }),
          1,
          { row: 2, col: 2 },
        ),
      },
    });
    await navigateTo(page, `/rooms/${ROOM_ID}`);
    const grid = page.getByTestId('go-board');
    await expect(grid).toBeVisible();
    const cell = (r: number, c: number) =>
      page.getByTestId(`go-cell-${r}-${c}`);

    // Taken points are focusable and named.
    await grid.focus();
    await expect(cell(0, 0)).toHaveAttribute('aria-label', 'A9: white stone');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await expect(cell(0, 0)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(cell(0, 0)).toHaveAttribute('aria-label', 'A9: white stone');

    // Walk to C7 (row 2, column 2) and play.
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(cell(2, 2)).toBeFocused();
    await expect(cell(2, 2)).toHaveAttribute('aria-label', 'C7: empty');
    await page.keyboard.press('Enter');

    await expect(cell(2, 2)).toHaveAttribute('aria-label', 'C7: black stone');
    await expect(page.getByTestId('a11y-live-region')).toContainText(
      /played black at C7/,
    );
  });
});
