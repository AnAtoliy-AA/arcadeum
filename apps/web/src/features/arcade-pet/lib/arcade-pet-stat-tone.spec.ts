import { describe, expect, it } from 'vitest';
import { statBarColor } from './arcade-pet-stat-tone';

describe('statBarColor', () => {
  it('is green when healthy, amber when getting low, red when urgent', () => {
    expect(statBarColor(100)).toBe('var(--success)');
    expect(statBarColor(99)).toBe('var(--success)');
    expect(statBarColor(60)).toBe('var(--success)');
    expect(statBarColor(59)).toBe('var(--warning)');
    expect(statBarColor(25)).toBe('var(--warning)');
    expect(statBarColor(24)).toBe('var(--danger)');
    expect(statBarColor(0)).toBe('var(--danger)');
  });
});
