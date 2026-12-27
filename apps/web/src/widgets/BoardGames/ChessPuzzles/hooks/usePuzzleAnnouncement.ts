import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import { nextLiveMessage } from '@/shared/lib/liveMessage';
import {
  describePuzzleChange,
  type PuzzleView,
} from '../lib/puzzleAnnouncement';

/**
 * Localized live-region sentence for the puzzle ("Correct move", "Puzzle
 * solved"). Empty until the first change after mount.
 */
export function usePuzzleAnnouncement(
  view: PuzzleView,
  colorName: string,
): string {
  const { t } = useTranslation();
  const prev = useRef<PuzzleView | null>(null);
  const [text, setText] = useState('');
  const { puzzleId, phase, lastMove, hintMove } = view;

  useEffect(() => {
    const next = { puzzleId, phase, lastMove, hintMove };
    const change = describePuzzleChange(prev.current, next);
    prev.current = next;
    if (!change) return;
    const message = t(
      `games.chess_v1.puzzleA11y.${change.key}` as TranslationKey,
      { ...change.vars, color: colorName },
    );
    setText((current) => nextLiveMessage(current, message));
  }, [puzzleId, phase, lastMove, hintMove, colorName, t]);

  return text;
}
