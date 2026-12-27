import { expect } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';
import { setupBoardGameRoom } from './fixtures/board-game-room';

const ROOM_ID = '507f1f77bcf86cd799439051';
const ME = '507f191e810c19729de860ea';
const BOT = 'bot-sea-1';
const SIZE = 10;

function board(cells: Record<string, number> = {}): number[][] {
  const b = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => 0),
  );
  for (const [key, v] of Object.entries(cells)) {
    const [r, c] = key.split(',').map(Number);
    b[r][c] = v;
  }
  return b;
}

const ship = (row: number, col: number) => ({
  id: `ship-${row}-${col}`,
  name: 'Patrol',
  size: 1,
  cells: [{ row, col }],
  hits: 0,
  sunk: false,
});

function state(botBoard: number[][], turn: number) {
  return {
    phase: 'battle',
    gridSize: SIZE,
    shipCount: 1,
    mode: 'classic',
    playerOrder: [ME, BOT],
    currentTurnIndex: turn,
    logs: [],
    players: [
      {
        playerId: ME,
        alive: true,
        board: board({ '0,0': 1 }),
        ships: [ship(0, 0)],
        shipsRemaining: 1,
        placementComplete: true,
      },
      {
        playerId: BOT,
        alive: true,
        board: botBoard,
        ships: [ship(9, 9)],
        shipsRemaining: 1,
        placementComplete: true,
      },
    ],
  };
}

test.describe('Sea battle keyboard and screen reader play', () => {
  test('fires at a cell with the keyboard and hears the result', async ({
    page,
  }) => {
    await setupBoardGameRoom(page, {
      roomId: ROOM_ID,
      userId: ME,
      gameId: 'sea_battle_v1',
      roomName: 'Keyboard Sea Battle',
      members: [
        { userId: ME, displayName: 'Tester', isHost: true },
        { userId: BOT, displayName: 'Bot' },
      ],
      initialState: state(board(), 0),
      replies: {
        'seaBattle.session.attack': state(board({ '2,2': 3 }), 1),
      },
    });
    await navigateTo(page, `/rooms/${ROOM_ID}`);
    const enemy = page.getByRole('grid', { name: /Bot/ });
    await expect(enemy).toBeVisible();
    const cell = (r: number, c: number) =>
      enemy.locator(`[data-row="${r}"][data-col="${c}"]`);

    // The enemy grid is a single tab stop; arrow keys move between cells.
    await enemy.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(cell(2, 2)).toBeFocused();
    await expect(cell(2, 2)).toHaveCSS('outline-style', 'solid');
    await expect(cell(2, 2)).toHaveAttribute('aria-label', 'c3, empty');

    // Enter fires exactly once and the miss is announced.
    await page.keyboard.press('Enter');
    await expect(cell(2, 2)).toHaveAttribute('aria-label', 'c3, miss');
    await expect(page.getByTestId('a11y-live-region')).toContainText(
      /Shot at c3 on .* board: miss/,
    );
  });
});
