import { describe, expect, it } from 'vitest';
import { checkersSquareName, diffCheckersMove } from './moveAnnouncement';
import type { Board } from '../types';

const empty = (): Board =>
  Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => null));
const man = (playerId: string) => ({ playerId, type: 'man' as const });

describe('diffCheckersMove', () => {
  it('detects a simple move', () => {
    const a = empty();
    a[5][0] = man('me');
    const b = empty();
    b[4][1] = man('me');
    expect(diffCheckersMove(a, b)).toEqual({
      playerId: 'me',
      from: { row: 5, col: 0 },
      to: { row: 4, col: 1 },
      captured: 0,
    });
  });
  it('counts captured pieces', () => {
    const a = empty();
    a[5][0] = man('me');
    a[4][1] = man('bot');
    const b = empty();
    b[3][2] = man('me');
    expect(diffCheckersMove(a, b)?.captured).toBe(1);
  });
  it('returns null for unrelated changes', () => {
    const a = empty();
    a[5][0] = man('me');
    expect(diffCheckersMove(a, empty())).toBeNull();
    expect(diffCheckersMove(empty(), empty())).toBeNull();
  });
});

describe('checkersSquareName', () => {
  it('matches the cell labels', () => {
    expect(checkersSquareName(5, 0, 8)).toBe('a3');
  });
});
