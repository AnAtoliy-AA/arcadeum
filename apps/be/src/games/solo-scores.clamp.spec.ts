import { clampInt } from './solo-scores.controller';

describe('clampInt (L8)', () => {
  it('falls back on missing or NaN input', () => {
    expect(clampInt(undefined, 20, 1, 100)).toBe(20);
    expect(clampInt('abc', 20, 1, 100)).toBe(20);
  });
  it('clamps to bounds', () => {
    expect(clampInt('999999', 20, 1, 100)).toBe(100);
    expect(clampInt('-5', 20, 1, 100)).toBe(1);
    expect(clampInt('-5', 0, 0, 10000)).toBe(0);
  });
  it('passes valid values', () => {
    expect(clampInt('50', 20, 1, 100)).toBe(50);
  });
});
