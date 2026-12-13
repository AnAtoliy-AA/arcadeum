import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, type Page } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';

/**
 * Replay viewer: real games recorded by the shared engines
 * (src/features/replay/lib/__fixtures__), served through a mocked API.
 */

interface Fixture {
  gameId: string;
  start: unknown;
  frames: Array<{ snapshot: unknown }>;
  result?: { winnerIds: string[]; isDraw: boolean };
  legacy?: { initialState: Record<string, unknown>; actions: unknown[] };
}

const FIXTURES = join(__dirname, '../src/features/replay/lib/__fixtures__');

function fixture(gameId: string): Fixture {
  return JSON.parse(
    readFileSync(join(FIXTURES, `${gameId}.json`), 'utf8'),
  ) as Fixture;
}

const ALICE = {
  id: 'user-1',
  displayName: 'Alice Replay',
  actor: {
    kind: 'user',
    name: 'Alice Replay',
    profileId: '64b7f0c2a1b2c3d4e5f60001',
    avatarId: null,
    frameId: null,
    role: null,
  },
};
const BOT = {
  id: 'bot-2',
  displayName: '',
  actor: {
    kind: 'bot',
    name: null,
    profileId: null,
    avatarId: null,
    frameId: null,
    role: null,
  },
};

function baseReplay(replayId: string, gameId: string) {
  return {
    replayId,
    roomId: 'room-e2e',
    sessionId: 'session-e2e',
    gameId,
    playerIds: ['user-1', 'bot-2'],
    players: [ALICE, BOT],
    durationMs: 9_000,
    createdAt: '2026-11-29T12:00:00Z',
  };
}

function recorded(replayId: string, gameId: string) {
  const f = fixture(gameId);
  return {
    ...baseReplay(replayId, gameId),
    result: f.result ?? { winnerIds: [], isDraw: true },
    initialState: {},
    actions: [],
    format: 2,
    start: f.start,
    frames: f.frames,
    totalMoves: f.frames.length,
  };
}

/** Stored before per-move frames existed (the reported empty-board case). */
function legacy(replayId: string, gameId: string) {
  const f = fixture(gameId);
  if (!f.legacy) throw new Error(`${gameId} has no legacy fixture`);
  return {
    ...baseReplay(replayId, gameId),
    result: f.result ?? { winnerIds: [], isDraw: true },
    initialState: f.legacy.initialState,
    actions: f.legacy.actions,
    totalMoves: f.legacy.actions.length,
  };
}

async function openReplay(page: Page, replay: { replayId: string }) {
  await page.route(`**/games/replays/${replay.replayId}`, (route) =>
    route.fulfill({ json: { replay } }),
  );
  await navigateTo(page, `/en/replay/${replay.replayId}`);
  await expect(page.getByTestId('replay-page')).toBeVisible();
}

const tttMarks = (page: Page) =>
  page.locator(
    '[data-testid="replay-board-tic-tac-toe"] [data-symbol]:not([data-symbol=""])',
  );

test.describe('Replay viewer', () => {
  test('legacy tic-tac-toe replay shows marks while stepping', async ({
    page,
  }) => {
    const replay = legacy('rp-ttt-legacy', 'tic_tac_toe_v1');
    await openReplay(page, replay);

    await expect(page.getByTestId('replay-title')).toHaveText(
      'Tic-Tac-Toe Replay',
    );
    await expect(page.getByTestId('replay-date')).toHaveText(
      'November 29, 2026',
    );
    await expect(page.getByTestId('replay-result')).toContainText('Draw');
    await expect(page.getByTestId('replay-player').first()).toContainText(
      'Alice Replay',
    );
    await expect(page.getByTestId('replay-player').nth(1)).toContainText('Bot');

    await expect(tttMarks(page)).toHaveCount(0);
    const next = page.getByRole('button', { name: 'Next move' });
    await next.click();
    await next.click();
    await expect(page.getByTestId('replay-step-counter')).toHaveText(
      'Move 2 / 9',
    );
    await expect(tttMarks(page)).toHaveCount(2);
    await expect(page.getByTestId('replay-move-caption')).toContainText(
      'Move 2 of 9',
    );
  });

  test('keyboard shortcuts step, jump and play', async ({ page }) => {
    const replay = recorded('rp-ttt', 'tic_tac_toe_v1');
    await openReplay(page, replay);

    await page.keyboard.press('ArrowRight');
    await expect(tttMarks(page)).toHaveCount(1);
    await page.keyboard.press('End');
    await expect(tttMarks(page)).toHaveCount(9);
    await page.keyboard.press('ArrowLeft');
    await expect(tttMarks(page)).toHaveCount(8);
    await page.keyboard.press('Home');
    await expect(tttMarks(page)).toHaveCount(0);

    await page.getByRole('button', { name: '4x' }).click();
    // Space on a focused button activates that button (a11y), so move focus
    // off the speed control before using the page-level shortcut.
    await page.getByTestId('replay-move-caption').click();
    await page.keyboard.press('Space');
    // Playback advances on its own (4x: a move every ~375ms).
    await expect(tttMarks(page)).not.toHaveCount(0, { timeout: 5_000 });
  });

  test('move list jumps to a move', async ({ page }) => {
    const replay = recorded('rp-ttt-list', 'tic_tac_toe_v1');
    await openReplay(page, replay);

    const list = page.getByTestId('replay-move-list');
    await list.getByRole('button').nth(5).click();
    await expect(tttMarks(page)).toHaveCount(6);
    await expect(list.getByRole('button').nth(5)).toHaveAttribute(
      'aria-current',
      'step',
    );
  });

  for (const [gameId, testId] of [
    ['chess_v1', 'replay-board-chess'],
    ['go_v1', 'replay-board-go'],
    ['sea_battle_v1', 'replay-board-sea-battle'],
    ['pachisi_v1', 'replay-board-race'],
    ['critical_v1', 'replay-board-table'],
  ] as const) {
    test(`${gameId} steps from the first to the last move`, async ({
      page,
    }) => {
      const replay = recorded(`rp-${gameId}`, gameId);
      await openReplay(page, replay);
      const board = page.getByTestId(testId);
      await expect(board).toBeVisible();
      const startHtml = await board.innerHTML();

      await page.getByRole('button', { name: 'Go to end' }).click();
      await expect(page.getByTestId('replay-step-counter')).toHaveText(
        `Move ${replay.totalMoves} / ${replay.totalMoves}`,
      );
      await expect(board).toBeVisible();
      expect(await board.innerHTML()).not.toBe(startHtml);
    });
  }

  test('a replay that cannot be rebuilt explains why', async ({ page }) => {
    const replay = {
      ...legacy('rp-broken', 'tic_tac_toe_v1'),
      initialState: {},
    };
    await openReplay(page, replay);
    await expect(page.getByTestId('replay-unavailable')).toContainText(
      "This replay can't be shown",
    );
    await expect(page.getByRole('gridcell')).toHaveCount(0);
  });

  test('fits a phone screen without horizontal scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const replay = recorded('rp-ttt-phone', 'tic_tac_toe_v1');
    await openReplay(page, replay);
    await page.keyboard.press('End');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.getByRole('button', { name: 'Next move' })).toBeVisible();
  });
});
