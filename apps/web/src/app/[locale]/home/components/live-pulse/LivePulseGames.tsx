'use client';

import Link from 'next/link';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { LiveGameRow } from './livePulseData';
import { LivePulseGameBadge, useLiveGameInfo } from './LivePulseGameBadge';
import { LivePulsePanel } from './LivePulsePanel';

interface Props {
  rows: LiveGameRow[];
  known: boolean;
}

function Chip({
  tone,
  children,
  testId,
}: {
  tone: 'live' | 'searching' | 'today';
  children: string;
  testId: string;
}) {
  return (
    <span
      data-testid={testId}
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
        tone === 'live' &&
          'bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] text-[color-mix(in_srgb,var(--danger)_60%,var(--color))]',
        tone === 'searching' &&
          'bg-[color-mix(in_srgb,var(--warning)_16%,transparent)] text-[color-mix(in_srgb,var(--warning)_60%,var(--color))]',
        tone === 'today' &&
          'bg-[var(--backgroundHover)] text-[var(--textSecondary)]',
      )}
    >
      {children}
    </span>
  );
}

/** Where people are playing: per-game live, searching and daily counts. */
export function LivePulseGames({ rows, known }: Props) {
  const { t } = useTranslation();
  const gameInfo = useLiveGameInfo();
  return (
    <LivePulsePanel
      testId="live-games-panel"
      title={t('home.liveGamesTitle')}
      subtitle={t('home.liveGamesSubtitle')}
    >
      {!known ? (
        <ul aria-hidden className="flex list-none flex-col gap-2 p-0">
          {[0, 1, 2].map((i) => (
            <li
              key={i}
              className="h-[52px] animate-pulse rounded-2xl bg-[var(--backgroundHover)]"
            />
          ))}
        </ul>
      ) : rows.length === 0 ? (
        <div
          data-testid="live-games-empty"
          className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--glassBorder)] px-4 py-6 text-center"
        >
          <p className="text-[15px] font-semibold text-[var(--color)]">
            {t('home.liveGamesEmptyTitle')}
          </p>
          <p className="max-w-xs text-[13px] text-[var(--textSecondary)]">
            {t('home.liveGamesEmptyBody')}
          </p>
        </div>
      ) : (
        <ul className="flex list-none flex-col gap-1 p-0">
          {rows.map((row) => {
            const game = gameInfo(row.gameId);
            return (
              <li key={row.gameId}>
                <Link
                  href={game.href}
                  data-testid="live-game-row"
                  data-game={row.gameId}
                  className="group flex items-center gap-3 rounded-2xl p-2 transition-colors duration-150 hover:bg-[var(--backgroundHover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary)] motion-reduce:transition-none"
                >
                  <LivePulseGameBadge
                    gameId={row.gameId}
                    accent={game.accent}
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate text-[14px] font-semibold text-[var(--color)]">
                      {game.name}
                    </span>
                    <span className="flex flex-wrap gap-1">
                      {row.live > 0 && (
                        <Chip tone="live" testId="live-game-live">
                          {t('home.liveGameLive', { count: row.live })}
                        </Chip>
                      )}
                      {row.searching > 0 && (
                        <Chip tone="searching" testId="live-game-searching">
                          {t('home.liveGameSearching', {
                            count: row.searching,
                          })}
                        </Chip>
                      )}
                      {row.today > 0 && (
                        <Chip tone="today" testId="live-game-today">
                          {t('home.liveGameToday', { count: row.today })}
                        </Chip>
                      )}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-lg px-2 py-1 text-[13px] font-semibold text-[var(--primary)] group-hover:underline">
                    {t('home.liveGamePlay')}
                    <span aria-hidden> →</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </LivePulsePanel>
  );
}
