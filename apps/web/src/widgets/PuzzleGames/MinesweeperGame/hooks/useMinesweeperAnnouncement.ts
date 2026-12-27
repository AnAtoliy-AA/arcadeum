import { useEffect, useRef, useState } from 'react';
import { nextLiveMessage } from '@/shared/lib/liveMessage';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import { describeMinesweeperChange } from '../lib/announcement';
import type { MinesweeperState } from '../types';

/**
 * Localized sentence for the live region ("Revealed 3", "Mine flagged. 9
 * mines left"). Empty until the first change seen after mount, so reopening
 * a saved game stays silent.
 */
export function useMinesweeperAnnouncement(game: MinesweeperState): string {
  const { t } = useTranslation();
  const prev = useRef<MinesweeperState | null>(null);
  const [text, setText] = useState('');

  useEffect(() => {
    const change = describeMinesweeperChange(prev.current, game);
    prev.current = game;
    if (!change) return;
    const message = t(
      `games.minesweeper_v1.a11y.${change.key}` as TranslationKey,
      change.vars,
    );
    setText((current) => nextLiveMessage(current, message));
  }, [game, t]);

  return text;
}
