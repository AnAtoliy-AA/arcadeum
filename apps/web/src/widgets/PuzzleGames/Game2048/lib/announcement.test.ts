import { describe, expect, it } from 'vitest';
import { describeMove, mergedPairs } from './announcement';
import { move } from './engine';
import type { Game2048State } from '../types';

function state(grid: number[], score = 0): Game2048State {
  return { grid, score, status: 'playing', keepPlaying: false, moves: 0 };
}

const rng = () => 0;

describe('mergedPairs', () => {
  it('returns the merged tile values, once per pair', () => {
    // prettier-ignore
    const grid = [
      2, 2, 2, 2,
      4, 4, 0, 8,
      0, 0, 0, 0,
      0, 0, 0, 0,
    ];
    expect(mergedPairs(grid, 'left')).toEqual([4, 4, 8]);
  });

  it('honours the direction', () => {
    // prettier-ignore
    const grid = [
      2, 0, 0, 0,
      2, 0, 0, 0,
      0, 0, 0, 0,
      0, 0, 0, 0,
    ];
    expect(mergedPairs(grid, 'up')).toEqual([4]);
    expect(mergedPairs(grid, 'left')).toEqual([]);
  });
});

describe('describeMove', () => {
  // prettier-ignore
  const base = [
    8, 8, 0, 0,
    0, 0, 0, 0,
    0, 0, 0, 0,
    0, 0, 0, 0,
  ];

  it('announces a single merge with the new score', () => {
    const before = state(base, 100);
    const after = move(before, 'left', rng);
    expect(describeMove(before, 'left', after)).toEqual({
      key: 'merged',
      vars: { a: 8, b: 8, score: after.score },
      direction: 'left',
    });
    expect(after.score).toBe(116);
  });

  it('announces a slide without merges', () => {
    // prettier-ignore
    const before = state([0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4);
    const after = move(before, 'left', rng);
    expect(describeMove(before, 'left', after).key).toBe('slid');
  });

  it('summarises several merges', () => {
    // prettier-ignore
    const before = state([2, 2, 0, 0, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const after = move(before, 'left', rng);
    expect(describeMove(before, 'left', after)).toMatchObject({
      key: 'mergedMany',
      vars: { count: 2, max: 8 },
    });
  });

  it('says so when the move changes nothing', () => {
    const before = state(base);
    expect(describeMove(before, 'up', before)).toMatchObject({
      key: 'blocked',
    });
  });

  it('announces reaching 2048 and a lost board', () => {
    // prettier-ignore
    const won = state([1024, 1024, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(describeMove(won, 'left', move(won, 'left', rng)).key).toBe(
      'reached',
    );
    // prettier-ignore
    const full = state([
      4, 2, 4, 2,
      2, 4, 2, 4,
      4, 2, 4, 2,
      8, 16, 0, 4,
    ]);
    const after = move(full, 'right', rng);
    expect(after.status).toBe('lost');
    expect(describeMove(full, 'right', after).key).toBe('lost');
  });
});
