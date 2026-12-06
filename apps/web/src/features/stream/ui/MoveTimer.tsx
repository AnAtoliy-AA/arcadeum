'use client';

import { useElapsedSeconds, formatElapsed } from '@/shared/lib/elapsed';

/**
 * Seconds since the position last changed, ticking once per second. It is
 * the only part of the overlay that re-renders on a timer, so the rest of
 * the tree stays still between moves (no layout shift, minimal repaint).
 */
export function MoveTimer({ since }: { since: number }) {
  const elapsed = useElapsedSeconds(since);

  return (
    <span data-testid="overlay-move-timer" className="tabular-nums">
      {formatElapsed(elapsed)}
    </span>
  );
}
