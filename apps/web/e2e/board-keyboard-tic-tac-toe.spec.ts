import { expect } from '@playwright/test';
import {
  test,
  mockSession,
  navigateTo,
  mockRoomInfo,
  mockGameSocket,
  handleRoute,
} from './fixtures/test-utils';

const ROOM_ID = '507f1f77bcf86cd799439021';
const USER_ID = '507f191e810c19729de860ea';
const BOT_ID = 'bot-tic-tac-toe-1';

const members = [
  { id: USER_ID, userId: USER_ID, displayName: 'Tester', isHost: true },
  { id: BOT_ID, userId: BOT_ID, displayName: 'Bot', isHost: false },
];

const initialState = {
  phase: 'playing',
  options: {
    theme: 'classic',
    variant: 'classic',
    boardSize: 3,
    teamMode: false,
    expansionMargin: 3,
    infinityWinLength: 5,
  },
  board: [
    [null, null, null],
    [null, null, null],
    [null, null, null],
  ],
  winLength: 3,
  origin: { row: 0, col: 0 },
  playerOrder: [USER_ID, BOT_ID],
  currentTurnIndex: 0,
  players: [
    { playerId: USER_ID, symbol: 'X', alive: true },
    { playerId: BOT_ID, symbol: 'O', alive: true },
  ],
  teams: [],
  winLine: null,
  winnerId: null,
  isDraw: false,
  logs: [],
};

test.describe('Tic-tac-toe keyboard and screen reader play', () => {
  test.beforeEach(async ({ page }) => {
    await mockSession(page);
    await page.route('**/games/rooms/join', (route) =>
      handleRoute(route, { roomId: ROOM_ID }),
    );
    await page.route('**/games/*', async (route) => {
      if (route.request().resourceType() === 'document') {
        return route.continue();
      }
      return handleRoute(route, {});
    });
    await mockRoomInfo(page, {
      room: {
        id: ROOM_ID,
        gameId: 'tic_tac_toe_v1',
        name: 'Keyboard TTT',
        status: 'playing',
        playerCount: 2,
        maxPlayers: 2,
      },
    });
    await mockGameSocket(page, ROOM_ID, USER_ID, {
      gameId: 'tic_tac_toe_v1',
      roomJoinedPayload: {
        id: ROOM_ID,
        gameId: 'tic_tac_toe_v1',
        status: 'playing',
        members,
        session: {
          id: 'session-ttt-keyboard',
          roomId: ROOM_ID,
          gameId: 'tic_tac_toe_v1',
          status: 'playing',
          state: initialState,
        },
      },
    });
  });

  test('plays a full game vs the bot with the keyboard only', async ({
    page,
  }) => {
    await navigateTo(page, `/rooms/${ROOM_ID}`);
    const board = page.getByTestId('ttt-board');
    await expect(board).toBeVisible();

    // Tiny in-page engine: the human is X, the bot answers on the first
    // empty cell. Runs in the browser because the socket is a mock.
    await page.evaluate(
      ({ roomId, userId, botId, state }) => {
        const socket = window.gameSocket as unknown as {
          emit: (e: string, p?: unknown, a?: unknown) => unknown;
          trigger: (e: string, p?: unknown) => void;
        };
        const lines = [
          [
            [0, 0],
            [0, 1],
            [0, 2],
          ],
          [
            [1, 0],
            [1, 1],
            [1, 2],
          ],
          [
            [2, 0],
            [2, 1],
            [2, 2],
          ],
          [
            [0, 0],
            [1, 0],
            [2, 0],
          ],
          [
            [0, 1],
            [1, 1],
            [2, 1],
          ],
          [
            [0, 2],
            [1, 2],
            [2, 2],
          ],
          [
            [0, 0],
            [1, 1],
            [2, 2],
          ],
          [
            [0, 2],
            [1, 1],
            [2, 0],
          ],
        ];
        const current = JSON.parse(JSON.stringify(state));
        const publish = () =>
          socket.trigger('games.session.snapshot', {
            roomId,
            session: {
              id: 'session-ttt-keyboard',
              roomId,
              gameId: 'tic_tac_toe_v1',
              status: current.phase === 'game_over' ? 'completed' : 'playing',
              state: JSON.parse(JSON.stringify(current)),
            },
          });
        const settle = (who: string) => {
          for (const line of lines) {
            if (line.every(([r, c]) => current.board[r][c] === who)) {
              current.phase = 'game_over';
              current.winnerId = who;
              current.winLine = line.map(([row, col]) => ({ row, col }));
              return;
            }
          }
          if (current.board.every((r: unknown[]) => r.every(Boolean))) {
            current.phase = 'game_over';
            current.isDraw = true;
          }
        };
        const original = socket.emit.bind(socket);
        socket.emit = (event, payload, ack) => {
          if (event !== 'ticTacToe.session.place_mark') {
            return original(event, payload, ack);
          }
          const { row, col } = payload as { row: number; col: number };
          if (current.phase !== 'playing' || current.board[row][col]) {
            return socket;
          }
          current.board[row][col] = userId;
          settle(userId);
          if (current.phase === 'playing') {
            current.currentTurnIndex = 1;
          }
          setTimeout(() => {
            publish();
            if (current.phase !== 'playing') return;
            setTimeout(() => {
              const free = [0, 1, 2]
                .flatMap((r) => [0, 1, 2].map((c) => [r, c]))
                .find(([r, c]) => !current.board[r][c]);
              if (free) current.board[free[0]][free[1]] = botId;
              settle(botId);
              if (current.phase === 'playing') current.currentTurnIndex = 0;
              publish();
            }, 150);
          }, 50);
          return socket;
        };
      },
      { roomId: ROOM_ID, userId: USER_ID, botId: BOT_ID, state: initialState },
    );

    const cell = (r: number, c: number) =>
      page.getByTestId(`ttt-cell-${r}-${c}`);
    const live = page.getByTestId('a11y-live-region');

    // Cells have localized, descriptive names.
    await expect(cell(1, 1)).toHaveAttribute(
      'aria-label',
      'Row 2, column 2: empty',
    );

    // Tab into the board, then walk to the centre with the arrow keys.
    await board.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await expect(cell(1, 1)).toBeFocused();
    await expect(cell(1, 1)).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Enter');

    await expect(cell(1, 1)).toHaveAttribute('aria-label', /X/);
    await expect(cell(0, 0)).toHaveAttribute('aria-label', /O/);
    await expect(live).toContainText('Bot 1 played O on A1');
    await expect(live).toContainText('Your turn');

    // Occupied cells stay focusable: arrow over the bot's mark to (0, 2).
    await page.keyboard.press('ArrowUp');
    await expect(cell(0, 1)).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(cell(0, 0)).toBeFocused();
    // Enter on a taken cell does nothing.
    await page.keyboard.press('Enter');
    await expect(cell(0, 0)).toHaveAttribute('aria-label', /O/);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(cell(0, 2)).toBeFocused();
    await page.keyboard.press('Space');
    await expect(live).toContainText('Bot 1 played O on B1');

    // Win on the anti-diagonal: (2, 0).
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Home');
    await expect(cell(2, 0)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(live).toContainText('You won');
  });
});
