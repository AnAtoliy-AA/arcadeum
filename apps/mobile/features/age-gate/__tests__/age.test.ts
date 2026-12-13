import { describe, it, expect } from '@jest/globals';
import { computeAge, parseBirth } from '../lib/age';

const NOW = new Date(Date.UTC(2026, 5, 15));

describe('mobile age helpers', () => {
  it('computes a conservative age', () => {
    expect(computeAge({ birthYear: 2008, birthMonth: 5 }, NOW)).toBe(18);
    expect(computeAge({ birthYear: 2008, birthMonth: 6 }, NOW)).toBe(17);
  });

  it('parses only complete, plausible input', () => {
    expect(parseBirth('', 3, NOW)).toBeNull();
    expect(parseBirth('1990', null, NOW)).toBeNull();
    expect(parseBirth('199', 3, NOW)).toBeNull();
    expect(parseBirth('2027', 1, NOW)).toBeNull();
    expect(parseBirth('2026', 7, NOW)).toBeNull();
    expect(parseBirth('1890', 1, NOW)).toBeNull();
    expect(parseBirth('1990', 3, NOW)).toEqual({
      birthYear: 1990,
      birthMonth: 3,
    });
  });
});
