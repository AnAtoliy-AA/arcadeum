'use client';

import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { LiveStatsData } from '@/features/live-stats';
import type { LiveStatus } from './livePulseData';

interface Props {
  stats: LiveStatsData;
  /** Dashes while loading, "unavailable" on error, real numbers (0 too) once known. */
  status: LiveStatus;
}

/** Four headline numbers, each with a plain label and a one-line hint. */
export function LivePulseStats({ stats, status }: Props) {
  const { t } = useTranslation();
  const items = [
    {
      id: 'online',
      value: stats.onlineUsers,
      label: t('home.liveStatOnline'),
      hint: t('home.activityHintOnline'),
      dot: 'bg-[var(--success)]',
    },
    {
      id: 'live',
      value: stats.activeGames,
      label: t('home.liveStatLive'),
      hint: t('home.activityHintLive'),
      dot: 'bg-[var(--danger)]',
    },
    {
      id: 'searching',
      value: stats.waitingPlayers,
      label: t('home.liveStatSearching'),
      hint: t('home.activityHintSearching'),
      dot: 'bg-[var(--warning)]',
    },
    {
      id: 'today',
      value: stats.matchesToday,
      label: t('home.liveStatToday'),
      hint: t('home.activityHintToday'),
      dot: 'bg-[var(--info)]',
    },
  ];
  return (
    <dl
      data-testid="live-stats-strip"
      data-status={status}
      aria-busy={status === 'loading'}
      className="grid grid-cols-2 gap-2 md:grid-cols-4"
    >
      {items.map((item) => (
        <div
          key={item.id}
          data-testid={`live-stat-${item.id}`}
          title={item.hint}
          className="flex min-w-0 flex-col-reverse justify-end gap-1 rounded-2xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-3 py-3 sm:px-4"
        >
          <dt className="flex flex-col gap-0.5">
            <span className="text-[13px] font-semibold text-[var(--color)]">
              {item.label}
            </span>
            <span className="text-[11px] leading-snug text-[var(--textSecondary)]">
              {item.hint}
            </span>
          </dt>
          <dd className="flex items-center gap-2 font-mono font-black tabular-nums leading-none text-[var(--color)]">
            <span
              aria-hidden
              className={cx('h-2 w-2 shrink-0 rounded-full', item.dot)}
            />
            <span
              data-testid={`live-stat-${item.id}-value`}
              className={cx(
                status === 'error'
                  ? 'font-sans text-[14px] font-semibold text-[var(--textSecondary)]'
                  : 'text-[clamp(1.25rem,3vw,1.6rem)]',
              )}
            >
              {status === 'ready'
                ? item.value.toLocaleString()
                : status === 'error'
                  ? t('home.activityStatUnavailable')
                  : '-'}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
