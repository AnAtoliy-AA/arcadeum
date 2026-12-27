import { expect } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';

/** Saved board: 8 8 on the top row, nothing else, so the first merge is known. */
function savedGame() {
  return {
    state: {
      grid: [8, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      score: 100,
      best: 100,
      status: 'playing',
      keepPlayingFlag: false,
      moves: 3,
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

test.describe('2048 keyboard and screen reader play', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((saved) => {
      localStorage.setItem('arcadeum_game_2048_v1', JSON.stringify(saved));
    }, savedGame());
  });

  test('slides with arrow keys and WASD and hears the result', async ({
    page,
  }) => {
    // New tiles are random. Fix the spawn: with 15 empty cells after the first
    // merge, 0.2333 picks the 4th one (row 2, column 1) and a 2 (below 0.9).
    await page.addInitScript(() => {
      Math.random = () => 0.2333;
    });
    await navigateTo(page, '/en/games/2048/play');
    const board = page.getByRole('grid', { name: '2048 board' });
    const live = page.getByTestId('a11y-live-region');
    await expect(board).toBeVisible();
    await expect(board).toHaveAccessibleDescription(/Arrow keys or W A S D/);

    // Every tile is named by position and value.
    await expect(page.getByTestId('tile-0')).toHaveAccessibleName(
      'Row 1, column 1: 8',
    );
    await expect(page.getByTestId('tile-15')).toHaveAccessibleName(
      'Row 4, column 4: empty',
    );

    // The board is a tab stop with a visible focus ring.
    await board.focus();
    await expect(board).toHaveCSS('outline-style', 'solid');

    await page.keyboard.press('ArrowLeft');
    await expect(live).toHaveText('Merged 8 and 8, score 116');
    await expect(page.getByTestId('tile-0')).toHaveAccessibleName(
      'Row 1, column 1: 16',
    );

    await expect(page.getByTestId('tile-4')).toHaveAccessibleName(
      'Row 2, column 1: 2',
    );

    // 16 over 2 in the left column: sliding left changes nothing, and it is
    // announced; then WASD works (down slides both tiles).
    await page.keyboard.press('a');
    await expect(live).toHaveText(/^Nothing moved left/);
    await page.keyboard.press('s');
    await expect(live).toHaveText(/^Slid down\. Score 116$/);
  });

  test('browser shortcuts are not swallowed', async ({ page }) => {
    await navigateTo(page, '/en/games/2048/play');
    await expect(page.getByTestId('game-2048-board')).toBeVisible();
    const prevented = await page.evaluate(() => {
      const event = new KeyboardEvent('keydown', {
        key: 's',
        ctrlKey: true,
        cancelable: true,
        bubbles: true,
      });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(prevented).toBe(false);
  });

  test('respects reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await navigateTo(page, '/en/games/2048/play');
    const tile = page.getByTestId('tile-0');
    await expect(tile).toBeVisible();
    await expect(tile).toHaveCSS('transition-duration', '0s');
    await expect(tile).toHaveCSS('animation-name', 'none');
  });
});
