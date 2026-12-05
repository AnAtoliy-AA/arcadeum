'use client';

import { useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useLiveStatsStore } from '@/features/live-stats';
import {
  buildGameRows,
  liveStatus,
  pickRooms,
} from './live-pulse/livePulseData';
import { LivePulseStats } from './live-pulse/LivePulseStats';
import { PlayNowPanel } from './live-pulse/PlayNowPanel';
import { JustFinishedPanel } from './live-pulse/JustFinishedPanel';

/** Refresh while the tab is visible; sockets may also push updates. */
const REFRESH_MS = 30_000;
const GAME_CHIPS = 4;

/**
 * Home "Activity": headline numbers, what you can play right now and what
 * just finished, side by side on desktop and stacked (live first) on phones.
 */
export function HomeActivity() {
  const { t } = useTranslation();
  const { stats, fetchLiveStats, lastFetchedAt, fetchError } =
    useLiveStatsStore();
  const status = liveStatus(lastFetchedAt !== null, fetchError);
  const rooms = useMemo(() => pickRooms(stats.openRooms ?? []), [stats]);
  const games = useMemo(() => buildGameRows(stats, GAME_CHIPS), [stats]);
  const retry = useCallback(() => void fetchLiveStats(true), [fetchLiveStats]);

  useEffect(() => {
    void fetchLiveStats();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void fetchLiveStats();
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [fetchLiveStats]);

  return (
    <section
      data-testid="home-activity-section"
      aria-labelledby="home-activity-heading"
      className="relative z-[2] mx-auto my-8 w-full max-w-[1400px] px-4"
    >
      <div className="relative flex flex-col gap-5 overflow-hidden rounded-[28px] border border-[var(--glassBorder)] bg-[var(--glassBg)] p-4 shadow-[0_8px_32px_var(--shadowColor)] backdrop-blur-2xl sm:p-6 md:p-8">
        <div className="flex flex-col gap-1">
          <h2
            id="home-activity-heading"
            className="flex items-center gap-3 text-[clamp(1.4rem,3vw,2rem)] font-extrabold tracking-tight text-[var(--color)]"
          >
            {t('home.activityTitle')}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--success)_40%,transparent)] bg-[color-mix(in_srgb,var(--success)_12%,transparent)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-widest text-[color-mix(in_srgb,var(--success)_75%,var(--color))]">
              <span aria-hidden className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--success)] opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--success)]" />
              </span>
              {t('home.activityLiveBadge')}
            </span>
          </h2>
          <p className="text-[14px] text-[var(--textSecondary)]">
            {t('home.activitySubtitle')}
          </p>
        </div>

        <LivePulseStats stats={stats} status={status} />

        <div className="grid items-stretch gap-4 lg:grid-cols-2">
          <PlayNowPanel
            status={status}
            rooms={rooms}
            games={games}
            totalRooms={stats.waitingRooms + stats.activeGames}
            onRetry={retry}
          />
          <JustFinishedPanel />
        </div>
      </div>
    </section>
  );
}
