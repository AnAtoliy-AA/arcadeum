import { describe, it, expect } from 'vitest';
import { hitEvents, hpColor } from './hits';
import type { WaveFrame } from '../types';

const frame = (step: number, enemies: WaveFrame['enemies']): WaveFrame => ({
  step,
  enemies,
  shots: [],
});

describe('hitEvents', () => {
  it('reports nothing without two frames', () => {
    expect(hitEvents(null, frame(1, []))).toEqual([]);
    expect(hitEvents(frame(1, []), null)).toEqual([]);
  });

  it('reports damage dealt to an enemy that survived', () => {
    const prev = frame(1, [[7, 0, 3, 30, 30]]);
    const cur = frame(2, [[7, 0, 4, 22, 30]]);
    const [hit] = hitEvents(prev, cur);
    expect(hit.amount).toBe(8);
    expect(hit.key).toBe('7-2');
  });

  it('reports a defeat when an enemy disappears mid path', () => {
    const prev = frame(1, [[7, 0, 3, 5, 30]]);
    const cur = frame(2, []);
    expect(hitEvents(prev, cur)).toEqual([
      expect.objectContaining({ amount: null }),
    ]);
  });

  it('ignores enemies that did not lose health', () => {
    const prev = frame(1, [[7, 0, 3, 30, 30]]);
    const cur = frame(2, [[7, 0, 4, 30, 30]]);
    expect(hitEvents(prev, cur)).toEqual([]);
  });
});

describe('hpColor', () => {
  it('goes from green to amber to red as health drops', () => {
    expect(hpColor(0.9)).toContain('22c55e');
    expect(hpColor(0.5)).toBe('#facc15');
    expect(hpColor(0.1)).toBe('#ef4444');
  });
});
