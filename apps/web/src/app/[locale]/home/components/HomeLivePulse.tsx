'use client';

import { useEffect, useMemo } from 'react';
import { LinkButton } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useRoutes } from '@/shared/config/useRoutes';
import { useLiveStatsStore } from '@/features/live-stats';
import { buildGameRows, pickRooms } from './live-pulse/livePulseData';
import { LivePulseStats } from './live-pulse/LivePulseStats';
import { LivePulseRooms } from './live-pulse/LivePulseRooms';
import { LivePulseGames } from './live-pulse/LivePulseGames';
import { LivePulsePickerButton } from './live-pulse/LivePulsePickerButton';

/** Refresh while the tab is visible; sockets may also push updates. */
const REFRESH_MS = 30_000;

/**
 * Live Platform Activity: headline numbers, real rooms to join or watch,
 * and where people are playing, each with its own specific next step.
 */
export function HomeLivePulse() {
  const { t } = useTranslation();
  const routes = useRoutes();
  const { stats, fetchLiveStats, lastFetchedAt } = useLiveStatsStore();
  // Until the first response arrives zeros are unknown, not real zeros.
  const known = lastFetchedAt !== null;
  const rooms = useMemo(() => pickRooms(stats.openRooms ?? []), [stats]);
  const games = useMemo(() => buildGameRows(stats), [stats]);
  const totalRooms = stats.waitingRooms + stats.activeGames;

  useEffect(() => {
    void fetchLiveStats();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void fetchLiveStats();
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [fetchLiveStats]);

  return (
    <section
      data-testid="home-live-pulse-section"
      aria-labelledby="live-pulse-heading"
      className="relative z-[2] mx-auto my-8 w-full max-w-[1400px] px-4"
    >
      <div className="relative flex flex-col gap-5 overflow-hidden rounded-[28px] border border-[var(--glassBorder)] bg-[var(--glassBg)] p-4 shadow-[0_8px_32px_var(--shadowColor)] backdrop-blur-2xl sm:p-6 md:p-8">
        <div className="flex flex-col gap-1">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--success)_40%,transparent)] bg-[color-mix(in_srgb,var(--success)_12%,transparent)] px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest text-[var(--success)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--success)] opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--success)]" />
            </span>
            <span>{t('home.liveBadgeOnline')}</span>
          </div>
          <h2
            id="live-pulse-heading"
            className="mt-1 text-[clamp(1.4rem,3vw,2rem)] font-extrabold tracking-tight text-[var(--color)]"
          >
            {t('home.liveTitle')}
          </h2>
          <p className="text-[14px] text-[var(--textSecondary)]">
            {t('home.liveSubtitle')}
          </p>
        </div>

        <LivePulseStats stats={stats} known={known} />

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <LivePulseRooms rooms={rooms} total={totalRooms} known={known} />
          <LivePulseGames rows={games} known={known} />
        </div>

        <div
          role="group"
          aria-label={t('home.liveActionsLabel')}
          className="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <LivePulsePickerButton
            label={t('home.liveQuickMatchAction')}
            testId="live-quick-match"
          />
          {rooms.length > 0 && (
            <LinkButton
              href={routes.gameCreate}
              size="sm"
              variant="secondary"
              data-testid="live-footer-create-room"
            >
              {t('home.liveCreateRoomAction')}
            </LinkButton>
          )}
          <LinkButton
            href={routes.rooms}
            size="sm"
            variant="ghost"
            className="sm:ml-auto"
            data-testid="live-view-all-rooms"
          >
            {t('home.liveViewAllRooms')}
            <span aria-hidden>→</span>
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
