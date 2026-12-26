import { expect, test } from '@playwright/test';
import { BROKEN_TEXT, api } from './helpers';

interface ReplayList {
  entries: Array<{ replayId: string; totalMoves: number }>;
}

/**
 * Journey: open a recorded replay and step a move. Regression guard for the
 * empty replay board (#1774): after one step the board must show a mark.
 */
test('opens a replay and steps a move', async ({ page, request }) => {
  const list = await request.get(
    api('/games/replays?gameId=tic_tac_toe_v1&limit=10'),
  );
  expect(list.ok(), `GET /games/replays -> ${list.status()}`).toBe(true);
  const { entries } = (await list.json()) as ReplayList;
  const replay = entries.find((e) => e.totalMoves > 0);
  expect(replay, 'a recorded tic-tac-toe replay exists').toBeDefined();

  await page.goto(`/en/replay/${replay?.replayId}`);
  await expect(page.getByTestId('replay-page')).toBeVisible();
  await expect(page.getByTestId('replay-board-empty')).toHaveCount(0);

  await page.getByRole('button', { name: 'Next move' }).click();
  await expect(page.getByTestId('replay-step-counter')).toContainText(
    /^Move 1/,
  );
  await expect(
    page.locator(
      '[data-testid="replay-board-tic-tac-toe"] [data-symbol]:not([data-symbol=""])',
    ),
  ).toHaveCount(1);
  await expect(page.locator('body')).not.toContainText(BROKEN_TEXT);
});
