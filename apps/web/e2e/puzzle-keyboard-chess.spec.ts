import { expect, type Page } from '@playwright/test';
import { test, navigateTo, mockSession } from './fixtures/test-utils';
import { CURATED_PUZZLES } from '../src/features/chess/lib/curated-puzzles';

/**
 * The page replaces the curated daily puzzle with the API (or the bundled
 * bank) daily puzzle once it loads, and both change by day. The spec pins one
 * puzzle and serves it from the mocked daily endpoint, so it never depends on
 * the date or on a reachable backend.
 */
const puzzle = CURATED_PUZZLES.find((p) => p.moves.length === 3)!;
// Needs an opponent reply: a one-move puzzle jumps straight to "Puzzle solved"
// and never announces "Correct move" (the result already says it all).

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET, OPTIONS',
};

/**
 * Serves the pinned puzzle and returns a promise that settles once the page
 * has received it. The backend lives on another origin, so the mocked answer
 * needs CORS headers (and a preflight answer), or the page silently falls
 * back to the bundled puzzle bank.
 */
async function pinDailyPuzzle(page: Page) {
  let served!: () => void;
  const servedPromise = new Promise<void>((resolve) => {
    served = resolve;
  });
  // The page itself lives at /en/games/chess/puzzles/daily: only answer the
  // API call (fetch/xhr), never the document request.
  await page.route('**/chess/puzzles/daily', async (route) => {
    const request = route.request();
    const type = request.resourceType();
    if (type !== 'fetch' && type !== 'xhr') return route.fallback();
    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: CORS });
    }
    await route.fulfill({ json: puzzle, headers: CORS });
    served();
  });
  return { served: servedPromise };
}

const blackToMove = puzzle.fen.split(' ')[1] === 'b';

/** Focus a square, then walk to another one with the arrow keys. */
async function walk(page: Page, from: string, to: string) {
  await page.getByTestId(`chess-${from}`).focus();
  // White sits at the bottom unless the board is flipped for black.
  const sign = blackToMove ? -1 : 1;
  const dx = (to.charCodeAt(0) - from.charCodeAt(0)) * sign;
  const dy = (Number(to[1]) - Number(from[1])) * sign;
  for (let i = 0; i < Math.abs(dx); i += 1) {
    await page.keyboard.press(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
  }
  for (let i = 0; i < Math.abs(dy); i += 1) {
    await page.keyboard.press(dy > 0 ? 'ArrowUp' : 'ArrowDown');
  }
  await expect(page.getByTestId(`chess-${to}`)).toBeFocused();
}

/** Records every text the live region ever shows, so brief ones are testable. */
async function recordAnnouncements(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { __announced: string[] }).__announced = seen;
    const start = () => {
      new MutationObserver(() => {
        const text = document
          .querySelector('[data-testid="a11y-live-region"]')
          ?.textContent?.replace(/​/g, '');
        if (text && seen[seen.length - 1] !== text) seen.push(text);
      }).observe(document.documentElement, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    };
    document.addEventListener('DOMContentLoaded', start);
  });
}

const announced = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __announced: string[] }).__announced,
  );

/** Opens the daily puzzle once the pinned puzzle has reached the page. */
async function openPinnedPuzzle(page: Page, pinned: { served: Promise<void> }) {
  await navigateTo(page, '/en/games/chess/puzzles/daily');
  await pinned.served;
}

test.describe('Chess puzzle keyboard and screen reader play', () => {
  let pinned: { served: Promise<void> };

  test.beforeEach(async ({ page }) => {
    await mockSession(page);
    pinned = await pinDailyPuzzle(page);
    await recordAnnouncements(page);
  });

  // Quarantined: the pinned puzzle is not the one the page shows in CI.
  // Follow-up: https://github.com/AnAtoliy-AA/arcadeum/issues/1891
  test.fixme('solves the puzzle with the keyboard and hears every step', async ({
    page,
  }) => {
    await openPinnedPuzzle(page, pinned);
    const board = page.getByRole('grid', { name: /Chess puzzle board/ });
    await expect(board).toBeVisible();
    await expect(board).toHaveAccessibleName(/Arrow keys move between squares/);

    for (let i = 0; i < puzzle.moves.length; i += 2) {
      const move = puzzle.moves[i]!;
      const from = move.slice(0, 2);
      const to = move.slice(2, 4);
      await walk(page, from, from);
      await expect(page.getByTestId(`chess-${from}`)).toHaveCSS(
        'outline-style',
        'solid',
      );
      await page.keyboard.press('Enter');
      await expect(page.getByTestId(`chess-${from}`)).toHaveAttribute(
        'aria-label',
        /selected/,
      );
      await walk(page, from, to);
      await expect(page.getByTestId(`chess-${to}`)).toHaveAttribute(
        'aria-label',
        /legal move/,
      );
      await page.keyboard.press(i === 0 ? 'Space' : 'Enter');
      if (i + 2 < puzzle.moves.length) {
        // The opponent replies, then it is the player's turn again.
        const reply = puzzle.moves[i + 1]!;
        await expect(page.getByTestId('a11y-live-region')).toHaveText(
          `Opponent moved ${reply.slice(0, 2)} to ${reply.slice(2, 4)}. Your turn`,
        );
      }
    }
    await expect(page.getByTestId('a11y-live-region')).toHaveText(
      'Puzzle solved',
    );
    await expect.poll(() => announced(page)).toContain('Correct move');
  });

  test('announces a wrong move and R retries the same puzzle', async ({
    page,
  }) => {
    await openPinnedPuzzle(page, pinned);
    const live = page.getByTestId('a11y-live-region');
    const solution = puzzle.moves[0]!;
    const from = solution.slice(0, 2);
    await expect(page.getByTestId(`chess-${from}`)).toBeVisible();

    // Pick the first legal destination that is not the solution.
    await walk(page, from, from);
    await page.keyboard.press('Enter');
    const wrongTo = await page
      .locator('[data-testid^="chess-"][aria-label*="legal move"]')
      .evaluateAll(
        (squares, right) =>
          squares
            .map((el) => el.getAttribute('data-testid')!.replace('chess-', ''))
            .find((sq) => sq !== right) ?? null,
        solution.slice(2, 4),
      );
    test.skip(wrongTo === null, 'the first piece has a single legal move');
    await walk(page, from, wrongTo!);
    await page.keyboard.press('Enter');
    await expect(live).toHaveText('Not the solution. Press R to try again');

    await page.keyboard.press('r');
    await expect(live).toHaveText('Puzzle reset. Your turn');
    await expect(page.getByTestId(`chess-${from}`)).toHaveAttribute(
      'aria-label',
      new RegExp(`${from} (white|black)`),
    );
  });

  // Quarantined, same cause: https://github.com/AnAtoliy-AA/arcadeum/issues/1891
  test.fixme('a focused hint button announces the hint and is not also a shortcut', async ({
    page,
  }) => {
    await openPinnedPuzzle(page, pinned);
    const hint = page.getByTestId('puzzle-hint-btn');
    await expect(hint).toBeVisible();
    await hint.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('a11y-live-region')).toHaveText(
      `Hint: look at the piece on ${puzzle.moves[0]!.slice(0, 2)}`,
    );
  });
});
