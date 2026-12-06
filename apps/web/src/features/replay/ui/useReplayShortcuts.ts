'use client';

import { useEffect } from 'react';
import { useReplayStore } from '../store/replayStore';

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    target.isContentEditable ||
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT'
  );
}

/**
 * Replay keyboard shortcuts: Left/Right step, Space plays or pauses,
 * Home/End jump to the first or last move.
 */
export function useReplayShortcuts(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (isTyping(e.target)) return;
      const store = useReplayStore.getState();
      switch (e.key) {
        case 'ArrowLeft':
          store.stepBackward();
          break;
        case 'ArrowRight':
          store.stepForward();
          break;
        case 'Home':
          store.goToStep(0);
          break;
        case 'End':
          store.goToStep(store.totalSteps);
          break;
        case ' ':
        case 'k':
          // Let a focused button handle its own Space press.
          if (e.key === ' ' && e.target instanceof HTMLButtonElement) return;
          store.togglePlay();
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
