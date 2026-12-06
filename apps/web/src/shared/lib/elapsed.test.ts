import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  elapsedSeconds,
  formatElapsed,
  toLocalTime,
  useElapsedSeconds,
} from './elapsed';

describe('elapsedSeconds / formatElapsed', () => {
  it('never returns a negative value for a start in the future', () => {
    expect(elapsedSeconds(1_000, 3_000)).toBe(0);
    expect(formatElapsed(elapsedSeconds(1_000, 3_000))).toBe('0:00');
    expect(formatElapsed(-2)).toBe('0:00');
  });
  it('handles null / NaN starts', () => {
    expect(elapsedSeconds(5_000, null)).toBe(0);
    expect(elapsedSeconds(5_000, Number.NaN)).toBe(0);
  });
  it('formats m:ss', () => {
    expect(formatElapsed(0)).toBe('0:00');
    expect(formatElapsed(65)).toBe('1:05');
    expect(formatElapsed(754)).toBe('12:34');
  });
  it('corrects skewed server time into the local clock', () => {
    // server is 5s ahead of the client
    const serverNow = 105_000;
    const clientNow = 100_000;
    const offset = serverNow - clientNow;
    const serverStart = 103_000;
    expect(elapsedSeconds(clientNow, serverStart)).toBe(0);
    expect(elapsedSeconds(clientNow, toLocalTime(serverStart, offset))).toBe(2);
  });
});

describe('useElapsedSeconds', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('starts at 0 even when the hook mounted long before the start', () => {
    const { result, rerender } = renderHook(
      ({ start }: { start: number | null }) => useElapsedSeconds(start),
      { initialProps: { start: null as number | null } },
    );
    vi.setSystemTime(Date.now() + 60_000);
    rerender({ start: Date.now() });
    expect(result.current).toBe(0);
  });

  it('counts up each second and is never negative with a future start', () => {
    const { result } = renderHook(() => useElapsedSeconds(Date.now() + 2_000));
    expect(result.current).toBe(0);
    act(() => vi.advanceTimersByTime(1_000));
    expect(result.current).toBe(0);

    const start = Date.now();
    const r2 = renderHook(() => useElapsedSeconds(start));
    act(() => vi.advanceTimersByTime(3_000));
    expect(r2.result.current).toBe(3);
  });

  it('catches up immediately when the tab becomes visible after sleep', () => {
    const start = Date.now();
    const { result } = renderHook(() => useElapsedSeconds(start));
    // timers frozen (tab asleep): wall clock jumps without interval ticks
    vi.setSystemTime(start + 95_000);
    expect(result.current).toBe(0);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current).toBe(95);
    expect(formatElapsed(result.current)).toBe('1:35');
  });
});
