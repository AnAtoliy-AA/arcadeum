import { describe, it, expect } from 'vitest';
import { computeMaterial } from './material';
import type { Board, ChessMove, ChessPiece, PieceType } from '../types';

const empty = (): Board =>
  Array.from({ length: 8 }, () => Array<ChessPiece | null>(8).fill(null));

/** Standard start position. */
function startBoard(): Board {
  const b = empty();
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

const promo = (color: 'white' | 'black', to: PieceType): ChessMove =>
  ({
    from: { file: 'a', rank: 7 },
    to: { file: 'a', rank: 8 },
    piece: { type: 'pawn', color },
    captured: null,
    promotion: to,
    isCastle: false,
    isEnPassant: false,
    notation: `a8=${to}`,
  }) as ChessMove;

describe('computeMaterial', () => {
  it('is level at the start', () => {
    const m = computeMaterial(startBoard(), [], 'white');
    expect(m.captured).toEqual([]);
    expect(m.diff).toBe(0);
  });

  it('counts captured pieces and the lead for the side that took them', () => {
    const b = startBoard();
    b[0][3] = null; // black queen gone
    b[1][0] = null; // black pawn gone
    const white = computeMaterial(b, [], 'white');
    expect(white.captured).toEqual([
      { type: 'queen', count: 1 },
      { type: 'pawn', count: 1 },
    ]);
    expect(white.diff).toBe(10);
    const black = computeMaterial(b, [], 'black');
    expect(black.captured).toEqual([]);
    expect(black.diff).toBe(-10);
  });

  it('does not invent a captured pawn when a pawn promotes', () => {
    const b = startBoard();
    b[6][0] = null; // white pawn left the 7th... and became a queen
    b[4][0] = { type: 'queen', color: 'white' };
    const history = [promo('white', 'queen')];
    const black = computeMaterial(b, history, 'black');
    // The old board-vs-start logic reported a captured white pawn here.
    expect(black.captured).toEqual([]);
    // But the promotion is real material: a queen for a pawn is +8.
    expect(black.diff).toBe(-8);
    expect(computeMaterial(b, history, 'white').diff).toBe(8);
  });

  it('still counts a promoted queen that was later captured', () => {
    const b = startBoard();
    b[6][0] = null; // promoted pawn
    // ...and the new queen was captured, so only the original queen remains.
    const history = [promo('white', 'queen')];
    const black = computeMaterial(b, history, 'black');
    expect(black.captured).toEqual([{ type: 'queen', count: 1 }]);
  });

  it('handles under-promotion', () => {
    const b = startBoard();
    b[6][0] = null;
    b[4][0] = { type: 'knight', color: 'white' };
    const black = computeMaterial(b, [promo('white', 'knight')], 'black');
    expect(black.captured).toEqual([]);
    expect(black.diff).toBe(-2);
  });

  it('never reports negative captures when extra pieces exist (variants)', () => {
    const b = startBoard();
    b[4][4] = { type: 'queen', color: 'white' }; // dropped or otherwise extra
    const black = computeMaterial(b, [], 'black');
    expect(black.captured).toEqual([]);
  });
});
