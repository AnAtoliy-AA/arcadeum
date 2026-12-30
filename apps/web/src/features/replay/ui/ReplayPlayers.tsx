'use client';

import { Fragment, useMemo } from 'react';
import { TrophyIcon } from '@arcadeum/ui';
import { cx } from '@arcadeum/ui/utils/cx';
import {
  ActivityActorAvatar,
  ActivityActorName,
  useActorLabel,
} from '@/features/activity/ui/ActivityActor';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { ReplayDetail } from '../lib/types';
import { replayPlayerViews } from '../lib/replayPlayers';

/** Players with avatars, the winner highlighted, and the overall result. */
export function ReplayPlayers({ replay }: { replay: ReplayDetail }) {
  const { t } = useTranslation();
  const actorLabel = useActorLabel();
  const players = useMemo(() => replayPlayerViews(replay), [replay]);
  const winners = players.filter((p) => p.isWinner);

  const result = replay.result?.isDraw
    ? { text: t('games.replay.viewer.draw'), variant: 'neutral' as const }
    : winners.length > 0
      ? {
          text: t('games.replay.header.winner', {
            name: winners.map((w) => actorLabel(w.actor)).join(', '),
          }),
          variant: 'success' as const,
        }
      : {
          text: t('games.replay.viewer.noResult'),
          variant: 'neutral' as const,
        };

  return (
    <section
      aria-label={t('games.replay.viewer.playersLabel')}
      className="flex flex-col gap-3 rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4"
    >
      <ul className="flex list-none flex-wrap items-center gap-2 p-0">
        {players.map((p, i) => (
          <Fragment key={p.id}>
            {i > 0 && (
              <li
                aria-hidden
                className="px-1 text-[12px] font-semibold uppercase text-[var(--textSecondary)]"
              >
                {t('games.replay.viewer.vs')}
              </li>
            )}
            <li
              data-testid="replay-player"
              data-winner={p.isWinner || undefined}
              className={cx(
                'flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-1.5',
                p.isWinner
                  ? 'border-[color-mix(in_srgb,var(--success)_55%,transparent)] bg-[color-mix(in_srgb,var(--success)_12%,transparent)]'
                  : 'border-[var(--glassBorder)] bg-[var(--backgroundHover)]',
              )}
            >
              <ActivityActorAvatar actor={p.actor} />
              <ActivityActorName
                actor={p.actor}
                className="truncate text-[14px]"
              />
              {p.isWinner && (
                <span
                  className="flex items-center text-[var(--successFg)]"
                  title={t('games.replay.viewer.winner')}
                >
                  <TrophyIcon size={14} />
                  <span className="sr-only">
                    {t('games.replay.viewer.winner')}
                  </span>
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ul>
      <span
        data-testid="replay-result"
        className={cx(
          'inline-flex items-center gap-1.5 self-start rounded-full border px-3 py-1 text-[12px] font-semibold uppercase tracking-wide sm:self-auto',
          result.variant === 'success'
            ? 'border-[color-mix(in_srgb,var(--success)_55%,transparent)] bg-[color-mix(in_srgb,var(--success)_14%,transparent)] text-[var(--successFg)]'
            : 'border-[var(--glassBorderStrong)] bg-[var(--backgroundHover)] text-[var(--color)]',
        )}
      >
        {result.variant === 'success' && <TrophyIcon size={13} />}
        {result.text}
      </span>
    </section>
  );
}
