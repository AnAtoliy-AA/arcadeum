'use client';

import Link from 'next/link';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { LiveGameRow } from './livePulseData';
import { LivePulseGameBadge, useLiveGameInfo } from './LivePulseGameBadge';

/** Compact links to the games people are playing, with what is going on. */
export function PlayNowGames({ rows }: { rows: LiveGameRow[] }) {
  const { t } = useTranslation();
  const gameInfo = useLiveGameInfo();
  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--textSecondary)]">
        {t('home.activityBusyGames')}
      </h4>
      <ul
        data-testid="live-games-list"
        className="flex list-none flex-wrap gap-2 p-0"
      >
        {rows.map((row) => {
          const game = gameInfo(row.gameId);
          const parts = [
            row.live > 0 && t('home.liveGameLive', { count: row.live }),
            row.searching > 0 &&
              t('home.liveGameSearching', { count: row.searching }),
            row.today > 0 && t('home.liveGameToday', { count: row.today }),
          ].filter((p): p is string => typeof p === 'string');
          return (
            <li key={row.gameId} className="min-w-0 max-w-full">
              <Link
                href={game.href}
                data-testid="live-game-row"
                data-game={row.gameId}
                className="flex min-h-[44px] max-w-full items-center gap-2 rounded-2xl border border-[var(--glassBorder)] py-1 pl-1 pr-3 transition-colors duration-150 hover:border-[var(--primary)] hover:bg-[var(--backgroundHover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary)] motion-reduce:transition-none"
              >
                <LivePulseGameBadge gameId={row.gameId} accent={game.accent} />
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-[13px] font-semibold text-[var(--color)]">
                    {game.name}
                  </span>
                  <span className="truncate text-[11px] tabular-nums text-[var(--textSecondary)]">
                    {parts.join(' · ')}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
