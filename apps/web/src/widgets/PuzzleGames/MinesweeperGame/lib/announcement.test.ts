import { describe, expect, it } from 'vitest';
import { newGame, revealCell, toggleFlag } from './engine';
import { describeMinesweeperChange } from './announcement';
import type { MinesweeperState } from '../types';

const seeded = () => {
  let x = 7;
  return () => {
    x = (x * 16807) % 2147483647;
    return x / 2147483647;
  };
};

describe('describeMinesweeperChange', () => {
  it('is silent without a previous board or change', () => {
    const g = newGame('beginner');
    expect(describeMinesweeperChange(null, g)).toBeNull();
    expect(describeMinesweeperChange(g, g)).toBeNull();
  });

  it('is silent when the board is replaced', () => {
    expect(
      describeMinesweeperChange(newGame('beginner'), newGame('expert')),
    ).toBeNull();
  });

  it('announces a flag placed and removed with mines left', () => {
    const g = newGame('beginner');
    const flagged = toggleFlag(g, 0);
    expect(describeMinesweeperChange(g, flagged)).toEqual({
      key: 'flagPlaced',
      vars: { left: 9 },
    });
    expect(describeMinesweeperChange(flagged, toggleFlag(flagged, 0))).toEqual({
      key: 'flagRemoved',
      vars: { left: 10 },
    });
  });

  it('announces a cascade with the number of cells', () => {
    const next = revealCell(newGame('beginner'), 40, seeded());
    const result = describeMinesweeperChange(newGame('beginner'), next);
    expect(next.revealedCount).toBeGreaterThan(1);
    expect(result).toEqual({
      key: 'revealedMany',
      vars: { count: next.revealedCount },
    });
  });

  it('announces a single revealed number', () => {
    const base = revealCell(newGame('beginner'), 40, seeded());
    const index = base.cells.findIndex(
      (c) => c.state === 'hidden' && !c.mine && c.adjacent > 0,
    );
    const next = revealCell(base, index);
    expect(describeMinesweeperChange(base, next)).toEqual({
      key: 'revealedNumber',
      vars: { count: base.cells[index].adjacent },
    });
  });

  it('announces a loss and a win', () => {
    const base = revealCell(newGame('beginner'), 40, seeded());
    const mine = base.cells.findIndex((c) => c.mine);
    expect(describeMinesweeperChange(base, revealCell(base, mine))?.key).toBe(
      'lost',
    );
    const won: MinesweeperState = { ...base, status: 'won' };
    expect(describeMinesweeperChange(base, won)?.key).toBe('won');
  });
});
