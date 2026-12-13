'use client';

import type { CSSProperties } from 'react';
import { GameSymbol } from '@/app/[locale]/home/components/featured-games/gameMeta';
import {
  FALLBACK_GAME_ACCENT,
  getActivityGameMeta,
} from '@/features/activity/lib/activityGameMeta';
import { useLanguage } from '@/shared/i18n/useLanguage';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import type { ReplayDetail } from '../lib/types';
import { ReplayShareButton } from './ReplayShareButton';

type T = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;

interface ReplayHeaderProps {
  replay: ReplayDetail;
  t: T;
}

/** Localized game name, falling back to a neutral label for unknown ids. */
export function useReplayGameName(gameId: string, t: T): string {
  const meta = getActivityGameMeta(gameId);
  return meta?.nameKey ? t(meta.nameKey) : t('games.replay.viewer.unknownGame');
}

export function ReplayHeader({ replay, t }: ReplayHeaderProps) {
  const { locale } = useLanguage();
  const meta = getActivityGameMeta(replay.gameId);
  const gameName = useReplayGameName(replay.gameId, t);
  const minutes = Math.floor(replay.durationMs / 60_000);
  const seconds = Math.floor((replay.durationMs % 60_000) / 1000);
  const created = new Date(replay.createdAt);
  const dateStr = Number.isNaN(created.getTime())
    ? ''
    : new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(created);
  const style = {
    '--replay-accent': meta?.accent ?? FALLBACK_GAME_ACCENT,
  } as CSSProperties;

  return (
    <header
      style={style}
      className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <span
          aria-hidden
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--glassBorder)] bg-[color-mix(in_srgb,var(--replay-accent)_16%,transparent)] text-[color-mix(in_srgb,var(--replay-accent)_65%,var(--color))] sm:h-14 sm:w-14"
        >
          <GameSymbol
            gameId={replay.gameId}
            className="h-6 w-6 sm:h-7 sm:w-7"
          />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h1
            data-testid="replay-title"
            className="text-[clamp(1.35rem,4vw,1.9rem)] font-bold leading-tight text-[var(--color)]"
          >
            {t('games.replay.header.title', { game: gameName })}
          </h1>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-[var(--textSecondary)]">
            {dateStr && (
              <time dateTime={replay.createdAt} data-testid="replay-date">
                {dateStr}
              </time>
            )}
            <span aria-hidden>·</span>
            <span>
              {t('games.replay.header.moves', { count: replay.totalMoves })}
            </span>
            <span aria-hidden>·</span>
            <span>
              {t('games.replay.header.duration', {
                min: minutes,
                sec: seconds,
              })}
            </span>
          </p>
        </div>
      </div>
      <ReplayShareButton replayId={replay.replayId} t={t} />
    </header>
  );
}
