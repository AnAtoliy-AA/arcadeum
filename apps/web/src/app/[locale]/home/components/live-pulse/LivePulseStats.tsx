'use client';

import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { LiveStatsData } from '@/features/live-stats';

interface Props {
  stats: LiveStatsData;
  /** False until the first response: show dashes, not misleading zeros. */
  known: boolean;
}

/** Compact headline numbers. Informational only: actions live below. */
export function LivePulseStats({ stats, known }: Props) {
  const { t } = useTranslation();
  const items = [
    {
      id: 'online',
      value: stats.onlineUsers,
      label: t('home.liveStatOnline'),
      dot: 'bg-[var(--success)]',
    },
    {
      id: 'live',
      value: stats.activeGames,
      label: t('home.liveStatLive'),
      dot: 'bg-[var(--danger)]',
    },
    {
      id: 'searching',
      value: stats.waitingPlayers,
      label: t('home.liveStatSearching'),
      dot: 'bg-[var(--warning)]',
    },
    {
      id: 'today',
      value: stats.matchesToday,
      label: t('home.liveStatToday'),
      dot: 'bg-[var(--info)]',
    },
  ];
  return (
    <dl
      data-testid="live-stats-strip"
      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {items.map((item) => (
        <div
          key={item.id}
          data-testid={`live-stat-${item.id}`}
          className="flex flex-col-reverse justify-end gap-0.5 rounded-2xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-4 py-3"
        >
          <dt className="text-[12px] font-medium text-[var(--textSecondary)]">
            {item.label}
          </dt>
          <dd className="flex items-center gap-2 font-mono text-[clamp(1.25rem,3vw,1.6rem)] font-black tabular-nums leading-none text-[var(--color)]">
            <span
              aria-hidden
              className={cx('h-2 w-2 shrink-0 rounded-full', item.dot)}
            />
            <span data-testid={`live-stat-${item.id}-value`}>
              {known ? item.value.toLocaleString() : '-'}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
