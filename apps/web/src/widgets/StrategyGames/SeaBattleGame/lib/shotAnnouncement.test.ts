import { describe, expect, it } from 'vitest';
import {
  describeShotChanges,
  diffSeaBattle,
  seaCellName,
} from './shotAnnouncement';
import type { SeaBattleSnapshot } from '../types';

function snap(board: number[][], sunk = false): SeaBattleSnapshot {
  return {
    phase: 'battle',
    playerOrder: ['me', 'bot'],
    currentTurnIndex: 0,
    logs: [],
    players: [
      {
        playerId: 'bot',
        alive: true,
        board,
        ships: [{ id: 's', name: 'Boat', size: 1, cells: [], hits: 0, sunk }],
        shipsRemaining: 1,
        placementComplete: true,
      },
    ],
  } as unknown as SeaBattleSnapshot;
}

const t = (key: string, p?: Record<string, string | number>) =>
  `${key}|${JSON.stringify(p ?? {})}`;
const blank = () => Array.from({ length: 3 }, () => [0, 0, 0]);

describe('diffSeaBattle', () => {
  it('finds a new hit', () => {
    const next = blank();
    next[1][2] = 2;
    const [change] = diffSeaBattle(snap(blank()), snap(next));
    expect(change.shots).toEqual([{ row: 1, col: 2, hit: true }]);
  });
  it('reports newly sunk ships and ignores unchanged boards', () => {
    expect(diffSeaBattle(snap(blank()), snap(blank()))).toEqual([]);
    const [c] = diffSeaBattle(snap(blank()), snap(blank(), true));
    expect(c.newlySunk).toBe(1);
  });
});

describe('describeShotChanges', () => {
  it('names the cell and the result of a single shot', () => {
    const next = blank();
    next[0][2] = 3;
    const text = describeShotChanges(
      diffSeaBattle(snap(blank()), snap(next)),
      () => 'Bot 1',
      t as never,
    );
    expect(text).toContain('a11y.shot');
    expect(text).toContain('"cell":"c1"');
    expect(text).toContain('a11y.miss');
  });
  it('is empty without changes', () => {
    expect(describeShotChanges([], () => 'x', t as never)).toBe('');
  });
});

describe('seaCellName', () => {
  it('matches the cell labels', () => {
    expect(seaCellName(3, 2)).toBe('c4');
  });
});
