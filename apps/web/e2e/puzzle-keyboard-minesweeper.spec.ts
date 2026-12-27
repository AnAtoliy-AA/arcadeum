import { expect } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';

const SIZE = 9;
const MINES = [0, SIZE * SIZE - 1]; // top-left and bottom-right corners

/** A generated 9x9 board with two known mines, so the run is deterministic. */
function savedGame() {
  const cells = Array.from({ length: SIZE * SIZE }, (_, i) => {
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    const adjacent = MINES.filter((m) => {
      const mr = Math.floor(m / SIZE);
      const mc = m % SIZE;
      return m !== i && Math.abs(mr - r) <= 1 && Math.abs(mc - c) <= 1;
    }).length;
    return { mine: MINES.includes(i), adjacent, state: 'hidden' };
  });
  return {
    state: {
      game: {
        difficulty: 'beginner',
        width: SIZE,
        height: SIZE,
        mineCount: MINES.length,
        cells,
        generated: true,
        status: 'playing',
        revealedCount: 0,
        flagCount: 0,
      },
      startedAt: Date.now(),
      finishedAt: null,
      finished: null,
      history: [],
      usedUndo: false,
      flaglessMode: false,
    },
    version: 0,
  };
}

test.describe('Minesweeper keyboard and screen reader play', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((saved) => {
      localStorage.setItem(
        'arcadeum_minesweeper_game_v1',
        JSON.stringify(saved),
      );
    }, savedGame());
  });

  test('reveals, flags and loses using only the keyboard', async ({ page }) => {
    await navigateTo(page, '/en/games/minesweeper/play');
    const board = page.getByTestId('minesweeper-board');
    const live = page.getByTestId('a11y-live-region');
    await expect(board).toBeVisible();
    await expect(board).toHaveAccessibleDescription(/Arrow keys move.*F flags/);

    // Roving focus: the cells are not individual tab stops.
    await expect(board.locator('[role=gridcell][tabindex="0"]')).toHaveCount(0);
    await board.focus();

    // Arrow to row 1, column 2 and reveal a number.
    await page.keyboard.press('ArrowRight');
    const numberCell = board.locator('[data-board-cell="0:1"]');
    await expect(numberCell).toBeFocused();
    await expect(numberCell).toHaveCSS('outline-style', 'solid');
    await expect(numberCell).toHaveAttribute(
      'aria-label',
      'Row 1, column 2: hidden',
    );
    await page.keyboard.press('Enter');
    await expect(live).toHaveText('Revealed 1');
    await expect(numberCell).toHaveAttribute(
      'aria-label',
      'Row 1, column 2: revealed, 1 adjacent mines',
    );

    // Flag and unflag the mine with F.
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('f');
    await expect(live).toHaveText('Mine flagged. 1 mines left');
    await expect(board.locator('[data-board-cell="0:0"]')).toHaveAttribute(
      'aria-label',
      'Row 1, column 1: flagged',
    );
    await page.keyboard.press('F');
    await expect(live).toHaveText('Flag removed. 2 mines left');

    // Reveal the mine: game over is announced.
    await board.locator('[data-board-cell="0:0"]').focus();
    await page.keyboard.press('Enter');
    await expect(live).toHaveText('Boom! You hit a mine. Game over');
    await expect(board.locator('[data-board-cell="0:0"]')).toHaveAttribute(
      'aria-label',
      /: mine$/,
    );
  });

  test('Space opens the whole open area and announces the solved puzzle', async ({
    page,
  }) => {
    await navigateTo(page, '/en/games/minesweeper/play');
    const board = page.getByTestId('minesweeper-board');
    await expect(board).toBeVisible();
    await board.locator('[data-board-cell="4:4"]').focus();
    await page.keyboard.press('Space');
    await expect(page.getByTestId('a11y-live-region')).toHaveText(
      'Puzzle solved! You cleared every safe cell',
    );
  });

  test('flag mode makes Enter plant a flag and reduced motion removes transitions', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await navigateTo(page, '/en/games/minesweeper/play');
    const board = page.getByTestId('minesweeper-board');
    await expect(board).toBeVisible();
    const cell = board.locator('[data-board-cell="8:8"]');
    await expect(cell).toHaveCSS('transition-duration', '0s');

    await page.getByRole('button', { name: /Flag mode/ }).click();
    await cell.focus();
    await page.keyboard.press('Enter');
    await expect(cell).toHaveAttribute('aria-label', /flagged$/);
  });
});
