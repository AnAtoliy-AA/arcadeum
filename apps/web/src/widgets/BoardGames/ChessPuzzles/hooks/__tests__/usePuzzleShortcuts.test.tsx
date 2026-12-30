import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { usePuzzleShortcuts } from '../usePuzzleShortcuts';

function Harness(props: Parameters<typeof usePuzzleShortcuts>[0]) {
  usePuzzleShortcuts(props);
  return (
    <div>
      <button type="button">Retry</button>
      <div role="gridcell" tabIndex={0}>
        e2
      </div>
    </div>
  );
}

function press(
  target: Element | Window,
  key: string,
  init: KeyboardEventInit = {},
) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

describe('usePuzzleShortcuts', () => {
  it('runs the shortcut for a plain key press', () => {
    const onNext = vi.fn();
    const onHint = vi.fn();
    render(<Harness onNext={onNext} onHint={onHint} />);
    press(document.body, 'Enter');
    press(document.body, 'h');
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onHint).toHaveBeenCalledTimes(1);
  });

  it('leaves Space and Enter to a focused button or square', () => {
    const onNext = vi.fn();
    const { getByRole, getByText } = render(<Harness onNext={onNext} />);
    const enter = press(getByRole('button'), 'Enter');
    press(getByText('e2'), ' ');
    expect(onNext).not.toHaveBeenCalled();
    expect(enter.defaultPrevented).toBe(false);
  });

  it('does not swallow browser shortcuts such as Ctrl+S', () => {
    const onShowSolution = vi.fn();
    render(<Harness onShowSolution={onShowSolution} />);
    const event = press(document.body, 's', { ctrlKey: true });
    expect(onShowSolution).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });
});
