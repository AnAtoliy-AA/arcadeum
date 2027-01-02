import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAutoStart, AUTO_START_SECONDS } from './useAutoStart';

describe('useAutoStart', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = (enabled: boolean, ready: boolean) => {
    const onStart = vi.fn();
    const hook = renderHook(
      (p: { enabled: boolean; ready: boolean; key: string }) =>
        useAutoStart({
          enabled: p.enabled,
          ready: p.ready,
          activityKey: p.key,
          onStart,
        }),
      { initialProps: { enabled, ready, key: 'a' } },
    );
    return { ...hook, onStart };
  };

  it('starts the wave after the countdown', () => {
    const { result, onStart } = setup(true, true);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(AUTO_START_SECONDS - 1);
    act(() => {
      vi.advanceTimersByTime(AUTO_START_SECONDS * 1000);
    });
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it('does nothing when disabled or not ready', () => {
    const a = setup(false, true);
    const b = setup(true, false);
    act(() => {
      vi.advanceTimersByTime(20_000);
    });
    expect(a.onStart).not.toHaveBeenCalled();
    expect(b.onStart).not.toHaveBeenCalled();
    expect(a.result.current).toBeNull();
  });

  it('restarts the countdown when the player does something', () => {
    const { rerender, onStart } = setup(true, true);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    rerender({ enabled: true, ready: true, key: 'b' });
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(onStart).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
