import { expect } from '@playwright/test';
import {
  test,
  mockSession,
  navigateTo,
  mockRoomInfo,
  mockGameSocket,
  handleRoute,
} from './fixtures/test-utils';

const ROOM_ID = '507f1f77bcf86cd799439031';
const USER_WHITE_ID = '507f191e810c19729de860ea';
const USER_BLACK_ID = '507f1f77bcf86cd799439032';

function createInitialBoard() {
  return [
    [
      { type: 'rook', color: 'black' },
      { type: 'knight', color: 'black' },
      { type: 'bishop', color: 'black' },
      { type: 'queen', color: 'black' },
      { type: 'king', color: 'black' },
      { type: 'bishop', color: 'black' },
      { type: 'knight', color: 'black' },
      { type: 'rook', color: 'black' },
    ],
    Array(8).fill({ type: 'pawn', color: 'black' }),
    Array(8).fill(null),
    Array(8).fill(null),
    Array(8).fill(null),
    Array(8).fill(null),
    Array(8).fill({ type: 'pawn', color: 'white' }),
    [
      { type: 'rook', color: 'white' },
      { type: 'knight', color: 'white' },
      { type: 'bishop', color: 'white' },
      { type: 'queen', color: 'white' },
      { type: 'king', color: 'white' },
      { type: 'bishop', color: 'white' },
      { type: 'knight', color: 'white' },
      { type: 'rook', color: 'white' },
    ],
  ];
}

const pawn = (color: 'white' | 'black') => ({ type: 'pawn', color });

function chessState(afterE4: boolean) {
  const board = createInitialBoard();
  if (afterE4) {
    board[6][4] = null;
    board[4][4] = pawn('white');
  }
  return {
    phase: 'playing',
    gameCreatedAt: Date.now() - 3000,
    variant: 'standard',
    timeControl: null,
    board,
    currentTurnColor: afterE4 ? 'black' : 'white',
    castlingRights: {
      whiteKingSide: true,
      whiteQueenSide: true,
      blackKingSide: true,
      blackQueenSide: true,
    },
    enPassantTarget: null,
    moveHistory: afterE4
      ? [
          {
            from: { file: 'e', rank: 2 },
            to: { file: 'e', rank: 4 },
            piece: pawn('white'),
            captured: null,
            promotion: null,
            isCastle: false,
            isEnPassant: false,
            notation: 'e4',
          },
        ]
      : [],
    players: [
      { playerId: USER_WHITE_ID, color: 'white', isBot: false },
      { playerId: USER_BLACK_ID, color: 'black', isBot: false },
    ],
    winnerColor: null,
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    isDrawByRepetition: false,
    isDrawByFiftyMoveRule: false,
    isInsufficientMaterial: false,
    isDrawByAgreement: false,
    drawOfferedBy: null,
    takebackOfferedBy: null,
    takebackMoveIndex: null,
    clocks: null,
    positionHistory: [],
    currentTurnIndex: afterE4 ? 1 : 0,
    logs: [],
    halfMoveClock: 0,
    fullMoveNumber: 1,
    legalMovesForCurrentPlayer: afterE4
      ? []
      : [
          {
            from: { file: 'e', rank: 2 },
            to: { file: 'e', rank: 3 },
            promotion: null,
          },
          {
            from: { file: 'e', rank: 2 },
            to: { file: 'e', rank: 4 },
            promotion: null,
          },
        ],
  };
}

const session = (afterE4: boolean) => ({
  id: 'session-chess-keyboard',
  roomId: ROOM_ID,
  gameId: 'chess_v1',
  status: 'playing',
  state: chessState(afterE4),
});

const members = [
  {
    id: USER_WHITE_ID,
    userId: USER_WHITE_ID,
    displayName: 'White Player',
    isHost: true,
  },
  {
    id: USER_BLACK_ID,
    userId: USER_BLACK_ID,
    displayName: 'Black Player',
    isHost: false,
  },
];

test.describe('Chess keyboard and screen reader play', () => {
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
        gameId: 'chess_v1',
        name: 'Keyboard Chess',
        status: 'playing',
        playerCount: 2,
        maxPlayers: 2,
      },
    });
    await mockGameSocket(page, ROOM_ID, USER_WHITE_ID, {
      gameId: 'chess_v1',
      handlers: {
        'chess.session.move': {
          responseEvent: 'games.session.snapshot',
          responseData: { roomId: ROOM_ID, session: session(true) },
        },
      },
      roomJoinedPayload: {
        id: ROOM_ID,
        gameId: 'chess_v1',
        status: 'playing',
        members,
        session: session(false),
      },
    });
  });

  test('selects and moves a pawn with the keyboard and hears the move', async ({
    page,
  }) => {
    await navigateTo(page, `/rooms/${ROOM_ID}`);
    const grid = page.getByRole('grid').first();
    await expect(page.getByTestId('chess-e2')).toBeVisible();

    // Walk to e2 (row 7 of 8, column e) with the arrow keys.
    await grid.focus();
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowDown');
    for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
    const e2 = page.getByTestId('chess-e2');
    await expect(e2).toBeFocused();
    await expect(e2).toHaveCSS('outline-style', 'solid');
    await expect(e2).toHaveAttribute('aria-label', /e2 white pawn/);

    // Enter selects the pawn; its legal targets are announced in their names.
    await page.keyboard.press('Enter');
    await expect(e2).toHaveAttribute('aria-label', /selected/);
    await expect(page.getByTestId('chess-e4')).toHaveAttribute(
      'aria-label',
      /legal move/,
    );

    // Escape deselects, Enter selects again, then move two squares up.
    await page.keyboard.press('Escape');
    await expect(e2).not.toHaveAttribute('aria-label', /selected/);
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await expect(page.getByTestId('chess-e4')).toBeFocused();
    await page.keyboard.press('Space');

    await expect(page.getByTestId('chess-e4')).toHaveAttribute(
      'aria-label',
      /white pawn/,
    );
    await expect(page.getByTestId('a11y-live-region')).toContainText(
      /played e4/,
    );
  });
});
