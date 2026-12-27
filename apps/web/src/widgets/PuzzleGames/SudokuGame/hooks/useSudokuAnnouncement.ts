import { useEffect, useRef, useState } from 'react';
import { nextLiveMessage } from '@/shared/lib/liveMessage';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import { describeSudokuChange } from '../lib/announcement';
import type { SudokuState } from '../types';

/**
 * Localized sentence for the live region. Empty until the first change seen
 * after mount, so reopening a saved puzzle stays silent.
 */
export function useSudokuAnnouncement(
  game: SudokuState,
  selected: number | null,
): string {
  const { t } = useTranslation();
  const prev = useRef<SudokuState | null>(null);
  const selectedRef = useRef(selected);
  const [text, setText] = useState('');

  // Declared first so it runs before the diff effect below.
  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  useEffect(() => {
    const change = describeSudokuChange(
      prev.current,
      game,
      selectedRef.current,
    );
    prev.current = game;
    if (!change) return;
    const message = t(
      `games.sudoku_v1.a11y.${change.key}` as TranslationKey,
      change.vars,
    );
    setText((current) => nextLiveMessage(current, message));
  }, [game, t]);

  return text;
}
