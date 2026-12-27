import { expect } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';
import { setupBoardGameRoom } from './fixtures/board-game-room';

const ROOM_ID = '507f1f77bcf86cd799439071';
const ME = '507f191e810c19729de860ea';
const BOT = 'bot-backgammon-1';

function state(
  mine: Record<number, number>,
  turn: number,
  phase: 'roll' | 'move',
) {
  const points = Array.from({ length: 24 }, () => ({
    playerId: null as string | null,
    count: 0,
  }));
  for (const [idx, count] of Object.entries(mine)) {
    points[Number(idx)] = { playerId: ME, count };
  }
  points[0] = { playerId: BOT, count: 2 };
  return {
    phase,
    options: { theme: 'classic', variant: 'classic', mode: 'standard' },
    points,
    bar: {},
    borneOff: {},
    dice: phase === 'move' ? [3] : [],
    rolledDice: phase === 'move' ? [3, 0] : null,
    currentTurnIndex: turn,
    playerOrder: [ME, BOT],
    players: [
      {
        playerId: ME,
        color: 'white',
        alive: true,
        bar: 0,
        borneOff: 0,
        pipCount: 50,
      },
      {
        playerId: BOT,
        color: 'black',
        alive: true,
        bar: 0,
        borneOff: 0,
        pipCount: 50,
      },
    ],
    winnerId: null,
    isDraw: false,
    logs: [],
  };
}

test.describe('Backgammon keyboard and screen reader play', () => {
  test('selects and moves a checker with the keyboard and hears the move', async ({
    page,
  }) => {
    await setupBoardGameRoom(page, {
      roomId: ROOM_ID,
      userId: ME,
      gameId: 'backgammon_v1',
      roomName: 'Keyboard Backgammon',
      members: [
        { userId: ME, displayName: 'Tester', isHost: true },
        { userId: BOT, displayName: 'Bot' },
      ],
      initialState: state({ 23: 2 }, 0, 'move'),
      replies: {
        'backgammon.session.move': state({ 23: 1, 20: 1 }, 1, 'roll'),
      },
    });
    await navigateTo(page, `/rooms/${ROOM_ID}`);
    const grid = page.getByRole('grid', { name: /Backgammon board/ });
    await expect(grid).toBeVisible();
    const point = (n: number) => page.getByTestId(`point-${n}`);

    // End jumps to the last column of the top row: point 23 (named "Point 24").
    await grid.focus();
    await page.keyboard.press('End');
    await expect(point(23)).toBeFocused();
    await expect(point(23)).toHaveCSS('outline-style', 'solid');
    await expect(point(23)).toHaveAttribute(
      'aria-label',
      'Point 24: 2 of your checkers',
    );

    await page.keyboard.press('Enter');
    await expect(point(23)).toHaveAttribute('aria-label', /selected/);
    await expect(point(20)).toHaveAttribute('aria-label', /legal move/);

    // Escape deselects; select again and move three points along.
    await page.keyboard.press('Escape');
    await expect(point(23)).not.toHaveAttribute('aria-label', /selected/);
    await page.keyboard.press('Enter');
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft');
    await expect(point(20)).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(point(20)).toHaveAttribute(
      'aria-label',
      'Point 21: 1 of your checkers',
    );
    await expect(page.getByTestId('a11y-live-region')).toContainText(
      /moved a checker from 24 to 21/,
    );
  });
});
