import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWaveReplay } from './useWaveReplay';
import type { Tower, WaveReport } from '../types';

const tower: Tower = {
  id: 1,
  ownerId: 'a',
  type: 'arrow',
  level: 1,
  x: 4,
  y: 2,
  invested: 40,
};

const report = (wave: number): WaveReport => ({
  wave,
  towers: [tower],
  playerCount: 1,
  mode: 'classic',
  enemiesTotal: 8,
  killed: 0,
  leaked: 8,
  baseDamage: 8,
  goldEarned: {},
  killsByPlayer: {},
  clearBonus: 13,
});

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockReturnValue({ matches }),
  });
}

type Props = { r: WaveReport | null };
const setup = (initial: WaveReport | null) =>
  renderHook(({ r }: Props) => useWaveReplay(r), {
    initialProps: { r: initial },
  });

describe('useWaveReplay', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockReducedMotion(false);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not replay a wave that was already there on mount', () => {
    const { result } = setup(report(3));
    expect(result.current.replaying).toBe(false);
    expect(result.current.frame).toBeNull();
    expect(result.current.towers).toBeNull();
  });

  it('does nothing without a report', () => {
    const { result } = setup(null);
    expect(result.current.replaying).toBe(false);
  });

  it('replays a newly arrived wave from its tower snapshot, then finishes', () => {
    const { result, rerender } = setup(null);
    expect(result.current.replaying).toBe(false);

    rerender({ r: report(1) });
    expect(result.current.replaying).toBe(true);
    expect(result.current.wave).toBe(1);
    expect(result.current.towers).toEqual([tower]);
    expect(result.current.frame).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(result.current.replaying).toBe(false);
    expect(result.current.frame).toBeNull();
  });

  it('advances frames over time', () => {
    const { result, rerender } = setup(null);
    rerender({ r: report(2) });
    const firstStep = result.current.frame?.step ?? 0;
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.frame?.step).toBeGreaterThan(firstStep);
  });

  it('can be skipped', () => {
    const { result, rerender } = setup(null);
    rerender({ r: report(1) });
    expect(result.current.replaying).toBe(true);
    act(() => result.current.skip());
    expect(result.current.replaying).toBe(false);
  });

  it('replays each later wave but never the same wave twice', () => {
    const { result, rerender } = setup(report(1));
    expect(result.current.replaying).toBe(false);
    rerender({ r: report(1) });
    expect(result.current.replaying).toBe(false);
    rerender({ r: report(2) });
    expect(result.current.replaying).toBe(true);
    expect(result.current.wave).toBe(2);
  });

  it('skips the animation for users who prefer reduced motion', () => {
    mockReducedMotion(true);
    const { result, rerender } = setup(null);
    rerender({ r: report(1) });
    expect(result.current.replaying).toBe(false);
  });

  it('runs faster at 4x, stops while paused, and remembers the speed', () => {
    window.localStorage.clear();
    const { result, rerender } = setup(null);
    rerender({ r: report(1) });
    act(() => result.current.setSpeed(4));
    expect(window.localStorage.getItem('arcadeum:td:replay-speed')).toBe('4');
    act(() => {
      vi.advanceTimersByTime(110);
    });
    expect(result.current.frame?.step).toBeGreaterThanOrEqual(3);
    act(() => result.current.togglePause());
    const at = result.current.frame?.step;
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.paused).toBe(true);
    expect(result.current.frame?.step).toBe(at);
    act(() => result.current.togglePause());
    expect(result.current.paused).toBe(false);
  });
});
