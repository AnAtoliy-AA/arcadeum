import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBuildSelection } from './useBuildSelection';

const setup = (over: Partial<Parameters<typeof useBuildSelection>[0]> = {}) => {
  const onPlace = vi.fn();
  const onNotice = vi.fn();
  const hook = renderHook(() =>
    useBuildSelection({
      canBuild: true,
      gold: 200,
      confirmPlacement: false,
      onPlace,
      onNotice,
      t: (key) => key,
      ...over,
    }),
  );
  return { ...hook, onPlace, onNotice };
};

describe('useBuildSelection', () => {
  it('builds on the first click with a mouse', () => {
    const { result, onPlace } = setup();
    act(() => result.current.handleSelectType('arrow'));
    act(() => result.current.handleCellClick(2, 2));
    expect(onPlace).toHaveBeenCalledWith('arrow', 2, 2);
  });

  it('on touch, the first tap marks the tile and the second tap builds', () => {
    const { result, onPlace } = setup({ confirmPlacement: true });
    act(() => result.current.handleSelectType('arrow'));
    act(() => result.current.handleCellClick(2, 2));
    expect(onPlace).not.toHaveBeenCalled();
    expect(result.current.pending).toEqual({ x: 2, y: 2 });
    act(() => result.current.handleCellClick(3, 2));
    expect(result.current.pending).toEqual({ x: 3, y: 2 });
    act(() => result.current.confirmPending());
    expect(onPlace).toHaveBeenCalledWith('arrow', 3, 2);
    expect(result.current.pending).toBeNull();
  });

  it('cancelling drops the pending tile', () => {
    const { result, onPlace } = setup({ confirmPlacement: true });
    act(() => result.current.handleSelectType('frost'));
    act(() => result.current.handleCellClick(1, 2));
    act(() => result.current.cancelPending());
    expect(result.current.pending).toBeNull();
    expect(onPlace).not.toHaveBeenCalled();
  });

  it('explains when there is not enough gold', () => {
    const { result, onPlace, onNotice } = setup({ gold: 10 });
    act(() => result.current.handleSelectType('sniper'));
    act(() => result.current.handleCellClick(2, 2));
    expect(onPlace).not.toHaveBeenCalled();
    expect(onNotice).toHaveBeenCalled();
  });

  it('drops the placement when the player can no longer build', () => {
    const { result, rerender } = renderHook(
      ({ canBuild }: { canBuild: boolean }) =>
        useBuildSelection({
          canBuild,
          gold: 200,
          confirmPlacement: false,
          onPlace: vi.fn(),
          onNotice: vi.fn(),
          t: (k) => k,
        }),
      { initialProps: { canBuild: true } },
    );
    act(() => result.current.handleSelectType('arrow'));
    expect(result.current.activePlacing).toBe('arrow');
    rerender({ canBuild: false });
    expect(result.current.activePlacing).toBeNull();
  });
});
