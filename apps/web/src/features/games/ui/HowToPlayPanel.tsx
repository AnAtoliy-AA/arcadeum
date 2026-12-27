'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface HowToPlayPanelProps {
  gameId: string;
  /** The rule cards, usually `<RulesModal panel />` of the game. */
  children: ReactNode;
}

const storageKey = (gameId: string) => `arcadeum.howToPlay.${gameId}`;

function readCollapsed(gameId: string): boolean {
  try {
    return window.localStorage.getItem(storageKey(gameId)) === 'collapsed';
  } catch {
    return false;
  }
}

function writeCollapsed(gameId: string, collapsed: boolean): void {
  try {
    if (collapsed) {
      window.localStorage.setItem(storageKey(gameId), 'collapsed');
    } else {
      window.localStorage.removeItem(storageKey(gameId));
    }
  } catch {
    // Storage can be blocked (private mode); the panel still works.
  }
}

/**
 * Collapsible "How to play" card shown in the lobby, before the first move.
 * Open by default so new players see the rules; the choice to collapse it is
 * remembered per game on this device.
 */
export function HowToPlayPanel({ gameId, children }: HowToPlayPanelProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);

  useEffect(() => {
    // Read the saved choice after mount so server and client render match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(!readCollapsed(gameId));
  }, [gameId]);

  return (
    <details
      open={open}
      onToggle={(e) => {
        const next = e.currentTarget.open;
        if (next !== open) {
          setOpen(next);
          writeCollapsed(gameId, !next);
        }
      }}
      data-testid="how-to-play-panel"
      className="group w-full rounded-2xl border border-[var(--glassBorder)] bg-[var(--surface)]/70 shadow-sm backdrop-blur-md"
    >
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary)] [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="flex items-center gap-2 text-base font-bold text-[var(--textPrimary)]">
            <span aria-hidden>📖</span>
            {t('games.lobby.howToPlayTitle')}
          </span>
          <span className="text-xs text-[var(--textSecondary)]">
            {t('games.lobby.howToPlayHint')}
          </span>
        </span>
        <span
          aria-hidden
          className="text-xs text-[var(--textSecondary)] transition-transform motion-reduce:transition-none group-open:rotate-180"
        >
          ▼
        </span>
      </summary>
      <div
        data-testid="how-to-play-content"
        className="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-2"
      >
        {children}
      </div>
    </details>
  );
}
