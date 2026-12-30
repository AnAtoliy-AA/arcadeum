import { expect } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';

const SOLUTION = [
  5, 3, 4, 6, 7, 8, 9, 1, 2, 6, 7, 2, 1, 9, 5, 3, 4, 8, 1, 9, 8, 3, 4, 2, 5, 6,
  7, 8, 5, 9, 7, 6, 1, 4, 2, 3, 4, 2, 6, 8, 5, 3, 7, 9, 1, 7, 1, 3, 9, 2, 4, 8,
  5, 6, 9, 6, 1, 5, 3, 7, 2, 8, 4, 2, 8, 7, 4, 1, 9, 6, 3, 5, 3, 4, 5, 2, 8, 6,
  1, 7, 9,
];

/** A saved puzzle that is one move from solved: only cells 1 and 2 are open. */
function savedGame() {
  const givens = SOLUTION.map((v, i) => (i < 2 ? 0 : v));
  return {
    state: {
      game: {
        difficulty: 'easy',
        solution: SOLUTION,
        givens,
        cells: givens,
        notes: Array.from({ length: 81 }, () => []),
        status: 'playing',
        mistakes: 0,
      },
      startedAt: Date.now(),
      finishedAt: null,
      finished: null,
      history: [],
      usedUndo: false,
      reachedMilestones: [],
    },
    version: 0,
  };
}

test.describe('Sudoku keyboard and screen reader play', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((saved) => {
      localStorage.setItem('arcadeum_sudoku_game_v1', JSON.stringify(saved));
    }, savedGame());
  });

  test('enters, clears and notes numbers using only the keyboard', async ({
    page,
  }) => {
    await navigateTo(page, '/en/games/sudoku/play');
    const board = page.getByRole('grid', { name: 'Sudoku' });
    const live = page.getByTestId('a11y-live-region');
    await expect(board).toBeVisible();
    await expect(board).toHaveAccessibleDescription(/Arrow keys move, 1 to 9/);

    // Roving focus: a single cell is a tab stop, and it is named.
    await expect(board.locator('[role=gridcell][tabindex="0"]')).toHaveCount(1);
    const first = page.getByTestId('sudoku-cell-0');
    await first.focus();
    await expect(first).toHaveCSS('outline-style', 'solid');
    await expect(first).toHaveAccessibleName('Row 1, column 1: empty');
    await expect(page.getByTestId('sudoku-cell-2')).toHaveAccessibleName(
      'Row 1, column 3: 4, given',
    );

    // A wrong digit is rejected and announced.
    await page.keyboard.press('9');
    await expect(live).toHaveText('Not correct. Mistakes: 1');

    await page.keyboard.press('5');
    await expect(live).toHaveText('Row 1 column 1 set to 5');
    await expect(first).toHaveAccessibleName('Row 1, column 1: 5');
    await page.keyboard.press('Backspace');
    await expect(live).toHaveText('Row 1 column 1 cleared');
    await page.keyboard.press('5');
    await expect(live).toHaveText('Row 1 column 1 set to 5');

    // Arrow keys move focus with the selection.
    await page.keyboard.press('ArrowRight');
    const second = page.getByTestId('sudoku-cell-1');
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute('aria-selected', 'true');

    // N switches to notes; the same key toggles a note.
    await page.keyboard.press('n');
    await page.keyboard.press('3');
    await expect(live).toHaveText('Note 3 added at row 1 column 2');
    await expect(second).toHaveAccessibleName(
      'Row 1, column 2: empty, notes 3',
    );
    await page.keyboard.press('n');
    await page.keyboard.press('3');
    await expect(live).toHaveText('Puzzle solved! Every cell is correct');
  });

  test('respects reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await navigateTo(page, '/en/games/sudoku/play');
    const cell = page.getByTestId('sudoku-cell-0');
    await expect(cell).toBeVisible();
    await expect(cell).toHaveCSS('transition-duration', '0s');
  });
});
