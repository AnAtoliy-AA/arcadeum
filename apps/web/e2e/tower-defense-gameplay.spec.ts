import { expect, type Page } from '@playwright/test';
import { TowerDefenseEngine } from '@arcadeum/games-core/games/tower-defense/tower-defense.engine';
import type { TowerDefenseState } from '@arcadeum/games-core/games/tower-defense/tower-defense.types';
import { test, navigateTo, mockSession } from './fixtures/test-utils';
import { setupBoardGameRoom } from './fixtures/board-game-room';
import { mockStreamRoom, STREAM_ROOM_ID } from './fixtures/stream-fixtures';

const ROOM_ID = '507f1f77bcf86cd799439091';
const ME = '507f191e810c19729de860ea';
const BOT = 'bot-tower-defense-1';

interface Emitted {
  event: string;
  payload: Record<string, unknown>;
}

const engine = new TowerDefenseEngine();
const ctx = (userId: string) => ({
  userId,
  roomId: ROOM_ID,
  sessionId: 'session-td',
  timestamp: new Date(),
});

/** Real engine states: what the server would publish after each action. */
function act(
  state: TowerDefenseState,
  userId: string,
  action: string,
  payload?: unknown,
): TowerDefenseState {
  const result = engine.executeAction(state, action, ctx(userId), payload);
  if (!result.success || !result.state) throw new Error(result.error);
  return { ...result.state, logs: [] } as TowerDefenseState;
}

function newGame(): TowerDefenseState {
  const state = engine.initializeState([ME, BOT], {
    options: { theme: 'adventure', mode: 'quick' },
  });
  state.currentTurnIndex = 0;
  state.roundStarterIndex = 0;
  return { ...state, logs: [] } as TowerDefenseState;
}

/** On touch devices a placement asks for a second tap: confirm it when shown. */
async function confirmIfAsked(page: Page) {
  const confirm = page.getByTestId('td-confirm-build');
  if (await confirm.isVisible().catch(() => false)) await confirm.click();
}

async function publish(page: Page, state: TowerDefenseState) {
  await page.evaluate(
    ({ roomId, state }) => {
      const socket = (
        window as unknown as {
          gameSocket: { trigger: (e: string, p: unknown) => void };
        }
      ).gameSocket;
      socket.trigger('games.session.snapshot', {
        roomId,
        session: {
          id: 'session-td',
          roomId,
          gameId: 'tower_defense_v1',
          status: state.phase === 'game_over' ? 'completed' : 'playing',
          state,
        },
      });
    },
    { roomId: ROOM_ID, state },
  );
}

async function emitted(page: Page, event: string): Promise<Emitted[]> {
  const all = await page.evaluate(
    () => (window as unknown as { _emitted: Emitted[] })._emitted,
  );
  return all.filter((e) => e.event === event);
}

test.describe('Tower Defense gameplay (solo vs bot)', () => {
  test.beforeEach(async ({ page }) => {
    await setupBoardGameRoom(page, {
      roomId: ROOM_ID,
      userId: ME,
      gameId: 'tower_defense_v1',
      roomName: 'Tower Defense e2e',
      members: [
        { userId: ME, displayName: 'Tester', isHost: true },
        { userId: BOT, displayName: 'Bot' },
      ],
      initialState: newGame(),
    });
    // Count XP refreshes: the client re-reads the profile when a game ends.
    await page.route('**/auth/me', (route) =>
      route.fulfill({
        json: { id: ME, username: 'testuser', xp: 240, level: 3 },
      }),
    );
    await page.addInitScript(() => {
      const w = window as unknown as {
        _emitted: Emitted[];
        gameSocket?: { emit: (e: string, p?: unknown) => unknown };
      };
      w._emitted = [];
      const poll = setInterval(() => {
        const s = w.gameSocket;
        if (!s) return;
        clearInterval(poll);
        const original = s.emit.bind(s);
        s.emit = (event: string, payload?: unknown) => {
          w._emitted.push({
            event,
            payload: (payload ?? {}) as Record<string, unknown>,
          });
          return original(event, payload);
        };
      }, 20);
    });
  });

  test('builds with mouse and keyboard, fights a wave and reaches the result screen', async ({
    page,
  }) => {
    const authMe = page.waitForRequest('**/auth/me', { timeout: 20_000 });
    await navigateTo(page, `/rooms/${ROOM_ID}`);

    const board = page.getByTestId('td-board');
    await expect(board).toBeVisible();
    await expect(board).toHaveAttribute('role', 'grid');
    await expect(page.getByTestId('td-status')).toBeVisible();

    // 1. Mouse: pick a tower, then a free tile.
    await page.getByTestId('td-palette-arrow').click();
    await page.getByTestId('td-tile-2-2').click();
    await confirmIfAsked(page);
    await expect
      .poll(
        async () =>
          (await emitted(page, 'towerDefense.session.place_tower'))[0]?.payload,
      )
      .toMatchObject({
        roomId: ROOM_ID,
        userId: ME,
        type: 'arrow',
        x: 2,
        y: 2,
      });

    let state = act(newGame(), ME, 'place_tower', {
      type: 'arrow',
      x: 2,
      y: 2,
    });
    await publish(page, state);
    const built = page.getByTestId('td-tile-2-2');
    await expect(built).toHaveAttribute('aria-label', /Arrow.*level 1.*2, 2/i);
    // Screen readers hear what the build did.
    await expect(
      page
        .locator('[aria-live]')
        .filter({ hasText: /built at tile 2, 2/i })
        .first(),
    ).toBeAttached();

    // 2. Keyboard: arm a cannon from the palette, move with arrows, place with Enter.
    const cannon = page.getByTestId('td-palette-cannon');
    await cannon.focus();
    await page.keyboard.press('Enter');
    await expect(cannon).toHaveAttribute('aria-pressed', 'true');
    await built.focus();
    await page.keyboard.press('ArrowRight');
    const next = page.getByTestId('td-tile-3-2');
    await expect(next).toBeFocused();
    await expect(next).toHaveAttribute('tabindex', '0');
    await expect(built).toHaveAttribute('tabindex', '-1');
    await page.keyboard.press('Enter');
    await confirmIfAsked(page);
    await expect
      .poll(
        async () =>
          (await emitted(page, 'towerDefense.session.place_tower')).length,
      )
      .toBe(2);
    expect(
      (await emitted(page, 'towerDefense.session.place_tower'))[1].payload,
    ).toMatchObject({
      type: 'cannon',
      x: 3,
      y: 2,
    });

    // The enemy path is announced but is not a build target.
    await expect(page.getByTestId('td-path-1-1')).toHaveAttribute(
      'aria-label',
      /path/i,
    );

    state = act(state, ME, 'place_tower', { type: 'cannon', x: 3, y: 2 });
    await publish(page, state);
    await expect(next).toHaveAttribute('aria-label', /Cannon.*level 1/i);

    // Pick a targeting mode for the new tower (radio group, 44px targets).
    await page.getByTestId('td-tile-3-2').click();
    await expect(page.getByTestId('td-target-first')).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await page.getByTestId('td-target-strongest').click();
    await expect
      .poll(
        async () =>
          (await emitted(page, 'towerDefense.session.set_target'))[0]?.payload,
      )
      .toMatchObject({ towerId: 2, target: 'strongest' });

    // 3. End the turn; the bot ends its turn and the wave is simulated.
    await page.getByTestId('td-end-turn').click();
    await expect
      .poll(
        async () =>
          (await emitted(page, 'towerDefense.session.end_turn')).length,
      )
      .toBe(1);
    state = act(state, ME, 'end_turn');
    state = act(state, BOT, 'end_turn');
    expect(state.lastWave?.wave).toBe(1);
    await publish(page, state);
    const skip = page.getByRole('button', { name: /skip/i });
    if (await skip.isVisible().catch(() => false)) await skip.click();
    await expect(page.getByTestId('td-wave-summary')).toBeVisible();
    await expect(page.getByTestId('td-hud')).toContainText(/2 ?\/ ?6/);

    // 4. The base falls on a later wave: defeat screen with stats, XP refreshed.
    const lost: TowerDefenseState = {
      ...state,
      phase: 'game_over',
      result: 'defeat',
      baseHealth: 0,
      wave: 3,
      lastWave: state.lastWave && { ...state.lastWave, wave: 2, leaked: 5 },
    };
    await publish(page, lost);
    await expect(page.getByTestId('game-result-title')).toBeVisible();
    await expect(page.getByTestId('game-result-modal')).toContainText(
      /waves survived/i,
    );
    await expect(page.getByTestId('game-result-modal')).toContainText(
      /towers built/i,
    );
    await expect(page.getByTestId('game-result-modal')).toContainText(
      /enemies defeated/i,
    );
    await expect(page.getByTestId('game-result-modal')).toContainText(
      /gold spent/i,
    );
    await authMe;
  });

  test('wins every wave and sees the victory screen', async ({ page }) => {
    await navigateTo(page, `/rooms/${ROOM_ID}`);
    await expect(page.getByTestId('td-board')).toBeVisible();
    const won: TowerDefenseState = {
      ...newGame(),
      phase: 'game_over',
      result: 'victory',
      wave: 6,
    };
    await publish(page, won);
    await expect(page.getByTestId('game-result-title')).toBeVisible();
    await expect(page.getByTestId('game-result-modal')).toContainText(
      /6 ?\/ ?6/,
    );
  });

  test('keeps the map usable at phone width', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await navigateTo(page, `/rooms/${ROOM_ID}`);
    const board = page.getByTestId('td-board');
    await expect(board).toBeVisible();
    const box = await board.boundingBox();
    expect(box?.width ?? 0).toBeLessThanOrEqual(390);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
    for (const type of ['arrow', 'cannon', 'frost', 'sniper', 'tesla']) {
      const palette = await page
        .getByTestId(`td-palette-${type}`)
        .boundingBox();
      expect(palette?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe('Tower Defense on the 24/7 stream scene', () => {
  test('renders the board and overlay for a bot vs bot room', async ({
    page,
  }) => {
    const bots = ['bot-a', 'bot-b'];
    let state = engine.initializeState(bots, {
      options: { theme: 'adventure', mode: 'quick' },
    });
    state.currentTurnIndex = 0;
    state.roundStarterIndex = 0;
    state = act(
      { ...state, logs: [] } as TowerDefenseState,
      'bot-a',
      'place_tower',
      { type: 'sniper', x: 3, y: 2 },
    );
    await mockSession(page);
    await mockStreamRoom(page, {
      gameId: 'tower_defense_v1',
      players: bots,
      state: state as unknown as Record<string, unknown>,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    await navigateTo(page, `/en/stream/${STREAM_ROOM_ID}`);
    await expect(page.getByTestId('broadcast-overlay')).toBeVisible();
    await expect(page.getByTestId('overlay-title')).toHaveText('Tower Defense');
    await expect(page.getByTestId('td-board')).toBeVisible();
    await expect(page.getByTestId('td-tile-3-2')).toHaveAttribute(
      'aria-label',
      /Sniper/i,
    );
    // The board must fit the 16:9 capture without being cut off.
    const stage = await page.getByTestId('board-stage').boundingBox();
    const board = await page.getByTestId('td-board').boundingBox();
    expect(
      board && stage && board.y + board.height <= stage.y + stage.height + 1,
    ).toBe(true);
    expect(
      board && stage && board.x + board.width <= stage.x + stage.width + 1,
    ).toBe(true);
  });
});
