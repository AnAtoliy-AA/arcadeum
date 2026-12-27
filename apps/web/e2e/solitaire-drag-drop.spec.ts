import { expect, type Locator, type Page } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';

type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
const c = (id: string, suit: Suit, rank: number) => ({
  id,
  suit,
  rank,
  faceUp: true,
});

/** Tableau: 0 = 7 of hearts, 1 = 6 of spades, 2 = ace of spades. */
async function seedBoard(page: Page) {
  await navigateTo(page, '/en/games/solitaire/play');
  await page.evaluate(
    ({ game }) => {
      localStorage.setItem(
        'arcadeum_solitaire_game_v1',
        JSON.stringify({
          state: {
            game,
            startedAt: Date.now(),
            finishedAt: null,
            finished: null,
            history: [],
            usedUndo: false,
            reachedMilestones: [],
          },
          version: 0,
        }),
      );
    },
    {
      game: {
        stock: [],
        waste: [],
        foundations: [[], [], [], []],
        tableau: [
          [c('h7', 'hearts', 7)],
          [c('s6', 'spades', 6)],
          [c('sa', 'spades', 1)],
          [],
          [],
          [],
          [],
        ],
        moves: 0,
        score: 0,
        drawMode: 'draw1',
      },
    },
  );
  await page.reload({ waitUntil: 'load' });
  await expect(page.getByTestId('solitaire-board')).toBeVisible();
}

async function center(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('element has no box');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Pointer-event drag that behaves like a finger on touch projects. */
async function dragTo(page: Page, from: Locator, to: Locator) {
  const a = await center(from);
  const b = await center(to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 });
  await page.mouse.move(b.x, b.y, { steps: 4 });
  return {
    release: () => page.mouse.up(),
  };
}

/** Real touch gesture through CDP (Chromium only): pointerType is 'touch'. */
async function touchDrag(page: Page, from: Locator, to: Locator) {
  const a = await center(from);
  const b = await center(to);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: string, x: number, y: number) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
    });
  await touch('touchStart', a.x, a.y);
  for (let i = 1; i <= 8; i += 1) {
    await touch(
      'touchMove',
      a.x + ((b.x - a.x) * i) / 8,
      a.y + ((b.y - a.y) * i) / 8,
    );
  }
  await touch('touchEnd', b.x, b.y);
}

const src = (page: Page, enc: string) =>
  page.locator(`[data-sol-src="${enc}"]`);
const drop = (page: Page, enc: string) =>
  page.locator(`[data-sol-drop="${enc}"]`);

test.describe('Solitaire drag and drop', () => {
  test('dragging a card onto a valid pile moves it', async ({ page }) => {
    await seedBoard(page);
    const drag = await dragTo(
      page,
      src(page, 'tableau:1:0'),
      drop(page, 'tableau:0'),
    );
    await expect(page.getByTestId('solitaire-drag-ghost')).toBeVisible();
    await drag.release();
    await expect(page.getByTestId('solitaire-drag-ghost')).toHaveCount(0);
    await expect(src(page, 'tableau:0:1')).toBeVisible();
    await expect(drop(page, 'tableau:1')).toBeVisible();
    await expect(src(page, 'tableau:1:0')).toHaveCount(0);
  });

  test('dragging an ace onto its foundation moves it', async ({ page }) => {
    await seedBoard(page);
    const drag = await dragTo(
      page,
      src(page, 'tableau:2:0'),
      drop(page, 'foundation:0'),
    );
    await drag.release();
    await expect(src(page, 'foundation:0')).toBeVisible();
    await expect(src(page, 'tableau:2:0')).toHaveCount(0);
  });

  test('an invalid drop snaps the card back', async ({ page }) => {
    await seedBoard(page);
    const drag = await dragTo(
      page,
      src(page, 'tableau:1:0'),
      drop(page, 'tableau:2'),
    );
    await drag.release();
    await expect(page.getByTestId('solitaire-drag-ghost')).toHaveCount(0);
    await expect(src(page, 'tableau:1:0')).toBeVisible();
    await expect(src(page, 'tableau:2:1')).toHaveCount(0);
  });

  test('click-to-move still works', async ({ page }) => {
    await seedBoard(page);
    await src(page, 'tableau:1:0').getByRole('button').click();
    await drop(page, 'tableau:0').getByRole('button').click();
    await expect(src(page, 'tableau:0:1')).toBeVisible();
  });

  test('touch drag moves a card (Chromium touch emulation)', async ({
    page,
    browserName,
    hasTouch,
  }) => {
    test.skip(browserName !== 'chromium' || !hasTouch, 'CDP touch only');
    await seedBoard(page);
    await touchDrag(page, src(page, 'tableau:1:0'), drop(page, 'tableau:0'));
    await expect(src(page, 'tableau:0:1')).toBeVisible();
  });
});
