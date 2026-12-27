'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';
import { Button } from '@arcadeum/ui';
import { claimDailyChallenge } from '@/features/daily-challenges/actions';
import type { DailyChallenge } from '@/features/daily-challenges/server/daily-challenges.types';
import { useRoutes } from '@/shared/config/useRoutes';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useTodayData } from '../model/useTodayData';
import { ReminderOptIn } from './ReminderOptIn';

const STREAK_GOAL = 7;

function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      className="h-2 w-full overflow-hidden rounded-full bg-[var(--glassBorder)]"
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/**
 * Home "what to do today" card: streak, the day's challenges, the single
 * next best action (gold play button) and the opt-in daily reminder.
 */
export function TodayCard() {
  const { t } = useTranslation();
  const routes = useRoutes();
  const { phase, reward, challenges, token, refresh } = useTodayData();
  const [claiming, setClaiming] = useState<string | null>(null);
  const [claimError, setClaimError] = useState(false);

  const claim = useCallback(
    async (challenge: DailyChallenge, date: string) => {
      setClaiming(challenge.challengeId);
      setClaimError(false);
      const res = await claimDailyChallenge(challenge.challengeId, date).catch(
        () => ({ ok: false as const, code: 'error' }),
      );
      setClaiming(null);
      if (res.ok) refresh();
      else setClaimError(true);
    },
    [refresh],
  );

  if (phase === 'loading' || phase === 'error') return null;

  if (phase === 'guest') {
    return (
      <section
        aria-label={t('pages.dailyRewards.today.title')}
        data-testid="today-card"
        data-phase="guest"
        className="mx-auto mb-3 flex w-full max-w-[480px] flex-col gap-3 rounded-xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-4"
      >
        <h2 className="text-base font-bold text-[var(--text)]">
          {t('pages.dailyRewards.today.title')}
        </h2>
        <p className="text-sm text-[var(--textSecondary)]">
          {t('pages.dailyRewards.today.guestBody')}
        </p>
        <Link href={routes.games} className="block no-underline">
          <Button variant="play" size="lg" fullWidth>
            {t('pages.dailyRewards.today.playNow')}
          </Button>
        </Link>
      </section>
    );
  }

  const streak = reward?.currentStreak ?? 0;
  const freezes = reward?.freezeTokens ?? 0;
  const list = challenges?.challenges ?? [];
  const done = list.filter((c) => c.completed).length;
  const next = list.find((c) => !c.completed);
  const claimable = list.find((c) => c.completed && !c.claimed);
  const allDone = list.length > 0 && done === list.length;
  const rewardReady = reward?.canClaim === true;

  const ctaHref = next?.gameId ? routes.gameDetail(next.gameId) : routes.games;

  return (
    <section
      aria-label={t('pages.dailyRewards.today.title')}
      data-testid="today-card"
      data-phase="ready"
      className="mx-auto mb-3 flex w-full max-w-[480px] flex-col gap-3 rounded-xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[var(--text)]">
          {t('pages.dailyRewards.today.title')}
        </h2>
        <span
          data-testid="today-streak"
          className="rounded-full bg-amber-400/15 px-3 py-1 text-sm font-bold text-amber-500"
        >
          {'🔥 '}
          {t('pages.dailyRewards.today.streak', { n: String(streak) })}
        </span>
      </div>

      <div>
        <ProgressBar done={Math.min(streak, STREAK_GOAL)} total={STREAK_GOAL} />
        <p
          data-testid="today-freeze"
          className="mt-1.5 text-xs text-[var(--textSecondary)]"
        >
          {freezes > 0
            ? t('pages.dailyRewards.today.freezeReady', {
                n: String(freezes),
              })
            : streak >= 3
              ? t('pages.dailyRewards.today.freezeHint')
              : t('pages.dailyRewards.today.streakHint')}
        </p>
        {freezes === 0 && streak >= 3 && (
          <Link
            href={routes.wallet}
            className="mt-1 inline-block text-xs font-semibold text-[var(--primaryFg)]"
          >
            {t('pages.dailyRewards.today.getFreeze')}
          </Link>
        )}
      </div>

      <ul className="flex flex-col gap-2" data-testid="today-tasks">
        <li className="flex items-center gap-2 text-sm text-[var(--text)]">
          <span aria-hidden>{rewardReady ? '🪙' : '✅'}</span>
          {rewardReady
            ? t('pages.dailyRewards.today.rewardReady')
            : t('pages.dailyRewards.today.rewardDone')}
        </li>
        {list.length > 0 && (
          <li className="flex flex-col gap-1.5 text-sm text-[var(--text)]">
            <span className="flex items-center gap-2">
              <span aria-hidden>{allDone ? '✅' : '🎯'}</span>
              {t('pages.dailyRewards.today.challengesProgress', {
                done: String(done),
                total: String(list.length),
              })}
            </span>
            <ProgressBar done={done} total={list.length} />
            {next && (
              <span
                data-testid="today-next-challenge"
                className="text-xs text-[var(--textSecondary)]"
              >
                {t('pages.dailyRewards.today.nextUp', {
                  task: next.description,
                })}
              </span>
            )}
          </li>
        )}
      </ul>

      {claimable && challenges && (
        <Button
          variant="secondary"
          size="md"
          fullWidth
          loading={claiming === claimable.challengeId}
          onClick={() => void claim(claimable, challenges.date)}
          data-testid="today-claim-challenge"
        >
          {t('pages.dailyChallenges.claim')} ({claimable.rewardAmount}{' '}
          {claimable.rewardType === 'gems'
            ? t('pages.dailyRewards.today.gems')
            : t('pages.dailyRewards.today.coins')}
          )
        </Button>
      )}
      {claimError && (
        <p role="alert" className="text-xs text-[var(--errorFg)]">
          {t('pages.dailyChallenges.errors.generic')}
        </p>
      )}

      {allDone && !claimable ? (
        <p
          className="text-center text-sm font-semibold text-[var(--text)]"
          data-testid="today-all-done"
        >
          {t('pages.dailyRewards.today.allDone')}
        </p>
      ) : (
        <Link href={ctaHref} className="block no-underline">
          <Button variant="play" size="lg" fullWidth data-testid="today-play">
            {t('pages.dailyRewards.today.playNow')}
          </Button>
        </Link>
      )}

      {token && <ReminderOptIn token={token} />}
    </section>
  );
}
