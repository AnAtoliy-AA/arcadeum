import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { enMessages } from '@/shared/i18n/messages/games/chess/en';
import { ChessPlayerHud } from './ChessPlayerHud';
import type {
  Board,
  ChessMove,
  ChessPiece,
  PieceColor,
  PieceType,
  PlayerClock,
} from '../types';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string | number>) => {
      const path = key.replace(/^games\./, '').split('.');
      let value: unknown = enMessages;
      for (const k of path) {
        value =
          value && typeof value === 'object'
            ? (value as Record<string, unknown>)[k]
            : undefined;
      }
      if (typeof value !== 'string') return key;
      return value.replace(/\{\{(\w+)\}\}/g, (_, p: string) =>
        String(params?.[p] ?? ''),
      );
    },
  }),
}));

function startBoard(): Board {
  const b: Board = Array.from({ length: 8 }, () =>
    Array<ChessPiece | null>(8).fill(null),
  );
  const back: PieceType[] = [
    'rook',
    'knight',
    'bishop',
    'queen',
    'king',
    'bishop',
    'knight',
    'rook',
  ];
  back.forEach((type, c) => {
    b[0][c] = { type, color: 'black' };
    b[7][c] = { type, color: 'white' };
    b[1][c] = { type: 'pawn', color: 'black' };
    b[6][c] = { type: 'pawn', color: 'white' };
  });
  return b;
}

const clocks: Record<PieceColor, PlayerClock> = {
  white: { remainingSeconds: 185, lastMoveTimestamp: 0 },
  black: { remainingSeconds: 300, lastMoveTimestamp: 0 },
};

function hud(over: Partial<Parameters<typeof ChessPlayerHud>[0]> = {}) {
  return (
    <ChessPlayerHud
      playerId="p1"
      name="Ada"
      color="white"
      isActive
      isGameOver
      clocks={clocks}
      currentTurnColor="white"
      gameCreatedAt={Date.now()}
      board={startBoard()}
      {...over}
    />
  );
}

describe('ChessPlayerHud', () => {
  it('shows a translated side label instead of the raw color id', () => {
    render(hud());
    expect(screen.getByText('White')).toBeInTheDocument();
    expect(screen.queryByText('white')).toBeNull();
  });

  it('exposes the clock to assistive tech as a labelled timer', () => {
    render(hud());
    expect(screen.getByRole('timer')).toHaveAccessibleName(
      'White clock: 03:05',
    );
    // Not a live region: it must not announce every second.
    expect(screen.getByRole('timer')).not.toHaveAttribute('aria-live');
  });

  it('shows the translated increment', () => {
    render(hud({ incrementSeconds: 2 }));
    expect(screen.getByText('+2s')).toBeInTheDocument();
  });

  it('lists captured pieces with an accessible summary and the lead', () => {
    const board = startBoard();
    board[0][3] = null; // black queen taken
    board[1][0] = null; // black pawn taken
    render(hud({ board }));
    expect(screen.getByTestId('captured-white')).toHaveAccessibleName(
      'Captured pieces: queen, pawn',
    );
    expect(screen.getByTestId('material-white')).toHaveTextContent('+10');
    expect(screen.getByTestId('material-white')).toHaveAccessibleName(
      'Ahead by 10',
    );
  });

  it('shows no lead badge when behind or level', () => {
    const board = startBoard();
    board[0][3] = null;
    render(hud({ color: 'black', board }));
    expect(screen.queryByTestId('material-black')).toBeNull();
    expect(screen.queryByTestId('captured-black')).toBeNull();
  });

  it('does not report a phantom capture after a promotion', () => {
    const board = startBoard();
    board[6][0] = null;
    board[4][0] = { type: 'queen', color: 'white' }; // promoted pawn
    const history = [
      {
        from: { file: 'a', rank: 7 },
        to: { file: 'a', rank: 8 },
        piece: { type: 'pawn', color: 'white' },
        captured: null,
        promotion: 'queen',
        isCastle: false,
        isEnPassant: false,
        notation: 'a8=Q',
      },
    ] as ChessMove[];
    render(hud({ color: 'black', board, moveHistory: history }));
    // Black has captured nothing: the pawn became a queen, it was not taken.
    expect(screen.queryByTestId('captured-black')).toBeNull();
  });

  it('marks the side to move', () => {
    const { container, rerender } = render(hud({ isGameOver: false }));
    expect(container.firstElementChild).toHaveAttribute('data-active', 'true');
    rerender(hud({ isGameOver: false, isActive: false }));
    expect(container.firstElementChild).not.toHaveAttribute('data-active');
  });
});
