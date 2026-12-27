import { describe, expect, it } from 'vitest';
import { diffGoMove, goCellName } from './moveAnnouncement';
import type { Cell } from '../types';

const board = (n: number): Cell[][] =>
  Array.from({ length: n }, () => Array.from({ length: n }, () => null));

describe('goCellName', () => {
  it('skips the letter I and counts rows from the bottom', () => {
    expect(goCellName(0, 0, 9)).toBe('A9');
    expect(goCellName(8, 8, 9)).toBe('J1');
    expect(goCellName(5, 3, 9)).toBe('D4');
  });
});

describe('diffGoMove', () => {
  it('finds the placed stone', () => {
    const next = board(9);
    next[2][3] = 'black';
    expect(diffGoMove(board(9), next)).toEqual({
      row: 2,
      col: 3,
      color: 'black',
      captured: 0,
    });
  });
  it('counts captured stones', () => {
    const prev = board(9);
    prev[1][1] = 'white';
    prev[1][2] = 'white';
    const next = board(9);
    next[4][4] = 'black';
    expect(diffGoMove(prev, next)?.captured).toBe(2);
  });
  it('returns null when nothing or several stones appeared', () => {
    expect(diffGoMove(board(9), board(9))).toBeNull();
    const next = board(9);
    next[0][0] = 'black';
    next[0][1] = 'white';
    expect(diffGoMove(board(9), next)).toBeNull();
  });
});
