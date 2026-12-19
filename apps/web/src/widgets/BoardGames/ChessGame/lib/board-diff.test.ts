import { describe, it, expect } from 'vitest';
import { diffBoardMoves } from './board-diff';
import type { Board, ChessPiece } from '../types';

const empty = (): Board =>
  Array.from({ length: 8 }, () => Array<ChessPiece | null>(8).fill(null));
const p = (
  type: ChessPiece['type'],
  color: ChessPiece['color'],
): ChessPiece => ({
  type,
  color,
});

describe('diffBoardMoves', () => {
  it('returns nothing for identical boards', () => {
    const b = empty();
    b[6][4] = p('pawn', 'white');
    expect(diffBoardMoves(b, b)).toEqual([]);
  });

  it('detects a simple move', () => {
    const a = empty();
    a[6][4] = p('pawn', 'white');
    const b = empty();
    b[4][4] = p('pawn', 'white');
    expect(diffBoardMoves(a, b)).toEqual([
      { fromRow: 6, fromCol: 4, toRow: 4, toCol: 4 },
    ]);
  });

  it('pairs the correct knight when two share a type', () => {
    const a = empty();
    a[7][1] = p('knight', 'white');
    a[7][6] = p('knight', 'white');
    const b = empty();
    b[7][1] = p('knight', 'white');
    b[5][5] = p('knight', 'white');
    expect(diffBoardMoves(a, b)).toEqual([
      { fromRow: 7, fromCol: 6, toRow: 5, toCol: 5 },
    ]);
  });

  it('slides the capturing piece, not the captured one', () => {
    const a = empty();
    a[4][4] = p('knight', 'white');
    a[2][3] = p('pawn', 'black');
    const b = empty();
    b[2][3] = p('knight', 'white');
    expect(diffBoardMoves(a, b)).toEqual([
      { fromRow: 4, fromCol: 4, toRow: 2, toCol: 3 },
    ]);
  });

  it('detects both pieces when castling', () => {
    const a = empty();
    a[7][4] = p('king', 'white');
    a[7][7] = p('rook', 'white');
    const b = empty();
    b[7][6] = p('king', 'white');
    b[7][5] = p('rook', 'white');
    expect(diffBoardMoves(a, b)).toHaveLength(2);
  });

  it('does not animate promotions or position jumps', () => {
    const a = empty();
    a[1][0] = p('pawn', 'white');
    const b = empty();
    b[0][0] = p('queen', 'white');
    expect(diffBoardMoves(a, b)).toEqual([]);

    const c = empty();
    c[0][0] = p('rook', 'black');
    c[0][1] = p('rook', 'black');
    c[0][2] = p('rook', 'black');
    expect(diffBoardMoves(empty(), c)).toEqual([]);
  });
});
