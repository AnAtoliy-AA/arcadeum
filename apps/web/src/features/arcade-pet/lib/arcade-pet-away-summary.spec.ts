import { describe, expect, it } from 'vitest';
import {
  applyDeterministicDecay,
  createInitialPet,
} from '@arcadeum/games-core';
import {
  buildAwayMessageParts,
  buildAwaySummary,
  formatAwayDuration,
  formatGrowthGained,
  type AwaySummary,
} from './arcade-pet-away-summary';

const HOUR = 60 * 60 * 1000;

function makePet(now: number) {
  const pet = createInitialPet({
    id: 'p1',
    name: 'Bit',
    species: 'dragon',
    now,
  } as Parameters<typeof createInitialPet>[0]);
  return { ...pet, stage: 'baby' as const };
}

describe('buildAwaySummary', () => {
  it('returns null for short absences', () => {
    const start = 1_000_000;
    const before = makePet(start);
    const after = applyDeterministicDecay(before, start + 5 * 60_000);
    expect(buildAwaySummary(before, after, start + 5 * 60_000)).toBeNull();
  });

  it('reports hunger drop after a long absence', () => {
    const start = 1_000_000;
    const before = makePet(start);
    const now = start + 6 * HOUR;
    const after = applyDeterministicDecay(before, now);
    const summary = buildAwaySummary(before, after, now);
    expect(summary).not.toBeNull();
    expect(summary?.petName).toBe('Bit');
    expect(summary?.hungerDrop).toBeGreaterThan(0);
  });
});

describe('formatAwayDuration', () => {
  it('formats minutes, hours and days', () => {
    expect(formatAwayDuration(20 * 60_000)).toBe('20m');
    expect(formatAwayDuration(5 * HOUR + 10 * 60_000)).toBe('5h 10m');
    expect(formatAwayDuration(50 * HOUR)).toBe('2d 2h');
  });
});

const baseSummary: AwaySummary = {
  petName: 'Bit',
  awayMs: 2 * HOUR + 38 * 60_000,
  hungerDrop: 11,
  growthHoursGained: 0,
  stageBefore: 'teen',
  stageAfter: 'teen',
};

describe('formatGrowthGained', () => {
  it('formats with the same style as the away duration', () => {
    expect(formatGrowthGained(1.5)).toBe('1h 30m');
    expect(formatGrowthGained(0.3)).toBe('18m');
    expect(formatGrowthGained(25)).toBe('1d 1h');
  });

  it('returns null when growth is under a minute or invalid', () => {
    expect(formatGrowthGained(0)).toBeNull();
    expect(formatGrowthGained(0.01)).toBeNull();
    expect(formatGrowthGained(Number.NaN)).toBeNull();
  });
});

describe('buildAwayMessageParts', () => {
  it('hides the growth sentence when nothing grew', () => {
    const parts = buildAwayMessageParts(baseSummary);
    expect(parts.map((p) => p.key)).toEqual(['awayHeader', 'awayHunger']);
    expect(parts[0]).toEqual({
      key: 'awayHeader',
      params: { duration: '2h 38m' },
    });
  });

  it('adds a plain-language growth sentence when the pet grew', () => {
    const parts = buildAwayMessageParts({
      ...baseSummary,
      growthHoursGained: 1.5,
    });
    expect(parts.map((p) => p.key)).toEqual([
      'awayHeader',
      'awayHunger',
      'awayGrowth',
    ]);
    expect(parts[2]).toEqual({
      key: 'awayGrowth',
      params: { growth: '1h 30m' },
    });
  });

  it('omits the hunger sentence when hunger did not change', () => {
    const parts = buildAwayMessageParts({
      ...baseSummary,
      hungerDrop: 0,
      growthHoursGained: 2,
    });
    expect(parts.map((p) => p.key)).toEqual(['awayHeader', 'awayGrowth']);
  });

  it('falls back to a calm line when only the stage changed', () => {
    const parts = buildAwayMessageParts({
      ...baseSummary,
      hungerDrop: 0,
      stageAfter: 'adult',
    });
    expect(parts.map((p) => p.key)).toEqual(['awayHeader', 'awayCalm']);
  });
});
