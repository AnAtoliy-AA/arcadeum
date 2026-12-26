import { describe, it, expect } from 'vitest';
import {
  createSeededRng,
  dealDaily,
  leaderboardDifficulty,
  utcDateKey,
} from './daily';

describe('createSeededRng', () => {
  it('returns the same sequence for the same seed', () => {
    const a = createSeededRng('seed-one');
    const b = createSeededRng('seed-one');
    const first = Array.from({ length: 20 }, () => a());
    const second = Array.from({ length: 20 }, () => b());
    expect(first).toEqual(second);
  });

  it('returns different sequences for different seeds', () => {
    const a = createSeededRng('seed-one');
    const b = createSeededRng('seed-two');
    expect(a()).not.toBe(b());
  });

  it('only returns numbers in [0, 1)', () => {
    const rng = createSeededRng('range-check');
    for (let i = 0; i < 1000; i += 1) {
      const n = rng();
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });

  it('is pinned to known values so the deal never silently changes', () => {
    const rng = createSeededRng('solitaire-daily-2026-12-26');
    expect(rng()).toBeCloseTo(0.8229087524, 9);
    expect(rng()).toBeCloseTo(0.6386407292, 9);
    expect(rng()).toBeCloseTo(0.8704586849, 9);
  });
});

describe('utcDateKey', () => {
  it('uses the UTC calendar day, not the local one', () => {
    expect(utcDateKey(new Date('2026-12-26T23:59:59.999Z'))).toBe('2026-12-26');
    expect(utcDateKey(new Date('2026-12-27T00:00:00.000Z'))).toBe('2026-12-27');
  });

  it('defaults to today', () => {
    expect(utcDateKey()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('dealDaily', () => {
  const topCards = (deal: ReturnType<typeof dealDaily>) =>
    deal.tableau.map((pile) => pile[pile.length - 1].id);

  it('deals the same layout for the same date', () => {
    const a = dealDaily('2026-12-26');
    const b = dealDaily('2026-12-26');
    expect(a).toEqual(b);
  });

  it('deals a different layout on a different date', () => {
    expect(topCards(dealDaily('2026-12-26'))).not.toEqual(
      topCards(dealDaily('2026-12-27')),
    );
  });

  it('is pinned to a known deal for a known date', () => {
    const deal = dealDaily('2026-12-26');
    expect(topCards(deal)).toEqual([
      'spades-1',
      'diamonds-9',
      'spades-9',
      'spades-4',
      'diamonds-10',
      'hearts-9',
      'diamonds-12',
    ]);
    expect(deal.stock).toHaveLength(24);
    expect(deal.stock[deal.stock.length - 1].id).toBe('clubs-4');
  });

  it('uses every card of the deck exactly once', () => {
    const deal = dealDaily('2026-12-26');
    const ids = [...deal.stock, ...deal.tableau.flat()].map((card) => card.id);
    expect(ids).toHaveLength(52);
    expect(new Set(ids).size).toBe(52);
  });

  it('starts fresh, marked as the daily deal, in the requested draw mode', () => {
    const deal = dealDaily('2026-12-26', 'draw3');
    expect(deal.dailyDate).toBe('2026-12-26');
    expect(deal.drawMode).toBe('draw3');
    expect(deal.moves).toBe(0);
    expect(deal.score).toBe(0);
    expect(deal.waste).toHaveLength(0);
    expect(dealDaily('2026-12-26').drawMode).toBe('draw1');
  });

  it('deals the same cards in either draw mode', () => {
    const one = dealDaily('2026-12-26', 'draw1');
    const three = dealDaily('2026-12-26', 'draw3');
    expect(three.tableau).toEqual(one.tableau);
    expect(three.stock).toEqual(one.stock);
  });
});

describe('leaderboardDifficulty', () => {
  it.each([
    [{ drawMode: 'draw1' as const }, 'default'],
    [{ drawMode: 'draw3' as const }, 'draw3'],
    [
      { drawMode: 'draw1' as const, dailyDate: '2026-12-26' },
      'daily-2026-12-26',
    ],
    [
      { drawMode: 'draw3' as const, dailyDate: '2026-12-26' },
      'daily-2026-12-26-draw3',
    ],
  ])('maps %j to the %s board', (game, expected) => {
    expect(leaderboardDifficulty(game)).toBe(expected);
  });

  it('keeps Draw 1 on the original default board so old scores stay put', () => {
    expect(leaderboardDifficulty({ drawMode: 'draw1' })).toBe('default');
  });
});
