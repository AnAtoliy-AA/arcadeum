import { describe, expect, it } from 'vitest';
import {
  decodeSource,
  decodeTarget,
  encodeSource,
  encodeTarget,
  hitTestDrop,
  sameTarget,
  validDropTargets,
  type DropRect,
} from './dnd';
import type { Card, SolitaireState } from '../types';

const card = (
  id: string,
  suit: Card['suit'],
  rank: number,
  faceUp = true,
): Card => ({ id, suit, rank, faceUp });

function state(partial: Partial<SolitaireState>): SolitaireState {
  return {
    stock: [],
    waste: [],
    foundations: [[], [], [], []],
    tableau: [[], [], [], [], [], [], []],
    moves: 0,
    score: 0,
    drawMode: 'draw1',
    ...partial,
  };
}

describe('solitaire dnd encoding', () => {
  it('round-trips sources and targets', () => {
    const sources = [
      { kind: 'waste' as const },
      { kind: 'foundation' as const, foundationIndex: 2 },
      { kind: 'tableau' as const, pileIndex: 4, cardIndex: 3 },
    ];
    for (const s of sources) expect(decodeSource(encodeSource(s))).toEqual(s);
    const targets = [
      { kind: 'foundation' as const, foundationIndex: 1 },
      { kind: 'tableau' as const, pileIndex: 6 },
    ];
    for (const t of targets) expect(decodeTarget(encodeTarget(t))).toEqual(t);
  });

  it('rejects malformed values', () => {
    expect(decodeSource(undefined)).toBeNull();
    expect(decodeSource('tableau:x:1')).toBeNull();
    expect(decodeTarget('bogus:1')).toBeNull();
    expect(decodeTarget('tableau')).toBeNull();
  });
});

describe('hitTestDrop', () => {
  const rects: DropRect[] = [
    {
      target: { kind: 'foundation', foundationIndex: 0 },
      left: 0,
      right: 50,
      top: 0,
      bottom: 70,
    },
    {
      target: { kind: 'tableau', pileIndex: 0 },
      left: 0,
      right: 50,
      top: 100,
      bottom: 170,
    },
  ];

  it('finds an exact hit', () => {
    expect(hitTestDrop(rects, 10, 10)).toEqual(rects[0].target);
  });

  it('treats the area under a tableau column as that column', () => {
    expect(hitTestDrop(rects, 10, 400)).toEqual(rects[1].target);
  });

  it('returns null outside every zone and below a foundation', () => {
    expect(hitTestDrop(rects, 300, 10)).toBeNull();
    expect(hitTestDrop(rects, 10, 80)).toBeNull();
  });
});

describe('validDropTargets', () => {
  it('lists only the zones that accept the dragged run', () => {
    const game = state({
      tableau: [
        [card('h7', 'hearts', 7)],
        [card('s6', 'spades', 6)],
        [card('sa', 'spades', 1)],
        [],
        [],
        [],
        [],
      ],
    });
    expect(
      validDropTargets(game, { kind: 'tableau', pileIndex: 1, cardIndex: 0 }),
    ).toEqual([{ kind: 'tableau', pileIndex: 0 }]);
    const aces = validDropTargets(game, {
      kind: 'tableau',
      pileIndex: 2,
      cardIndex: 0,
    });
    expect(aces).toEqual([{ kind: 'foundation', foundationIndex: 0 }]);
  });

  it('is empty for a face-down source', () => {
    const game = state({ tableau: [[card('x', 'clubs', 9, false)]] });
    expect(
      validDropTargets(game, { kind: 'tableau', pileIndex: 0, cardIndex: 0 }),
    ).toEqual([]);
  });

  it('sameTarget compares by value', () => {
    expect(
      sameTarget(
        { kind: 'tableau', pileIndex: 1 },
        { kind: 'tableau', pileIndex: 1 },
      ),
    ).toBe(true);
    expect(sameTarget(null, { kind: 'tableau', pileIndex: 1 })).toBe(false);
  });
});
