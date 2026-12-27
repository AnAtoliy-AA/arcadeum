import { describe, expect, it } from 'vitest';
import { cellName, findPlacedMark } from './moveAnnouncement';

const o = { row: 0, col: 0 };
const empty = [
  [null, null, null],
  [null, null, null],
  [null, null, null],
];

describe('findPlacedMark', () => {
  it('returns null without a previous board', () => {
    expect(findPlacedMark(null, { board: empty, origin: o })).toBeNull();
  });
  it('finds the single new mark', () => {
    const next = [
      [null, null, null],
      [null, 'b', null],
      [null, null, null],
    ];
    expect(
      findPlacedMark({ board: empty, origin: o }, { board: next, origin: o }),
    ).toEqual({ row: 1, col: 1, owner: 'b' });
  });
  it('ignores origin shifts when the board grows', () => {
    const prev = [[null, 'a']];
    const next = [
      [null, null, null],
      [null, null, 'a'],
    ];
    expect(
      findPlacedMark(
        { board: prev, origin: { row: 0, col: 0 } },
        { board: next, origin: { row: 1, col: 1 } },
      ),
    ).toBeNull();
  });
  it('stays silent when several marks change at once', () => {
    const next = [
      ['a', 'b', null],
      [null, null, null],
      [null, null, null],
    ];
    expect(
      findPlacedMark({ board: empty, origin: o }, { board: next, origin: o }),
    ).toBeNull();
  });
});

describe('cellName', () => {
  it('names cells like chess squares', () => {
    expect(cellName(1, 1)).toBe('B2');
    expect(cellName(0, 0)).toBe('A1');
  });
});
