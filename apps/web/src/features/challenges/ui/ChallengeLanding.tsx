'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useRoutes } from '@/shared/config/useRoutes';
import { trackSocialInviteLanded } from '@/shared/analytics/funnel';
import { challengesApi } from '../api';
import type { ChallengePreview } from '../types';

interface ChallengeLandingProps {
  token: string;
  gameName: string;
  /** Null when the link is unknown. */
  preview: ChallengePreview | null;
}

/**
 * Landing page for a "challenge a friend" link. Guests join with one tap,
 * with no sign-up. Ended, expired and unknown links get a clear next step.
 */
export function ChallengeLanding({
  token,
  gameName,
  preview,
}: ChallengeLandingProps) {
  const { t } = useTranslation();
  const routes = useRoutes();
  const router = useRouter();
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState(false);
  const landedRef = useRef(false);

  useEffect(() => {
    if (landedRef.current || preview?.status !== 'open') return;
    landedRef.current = true;
    trackSocialInviteLanded(token);
  }, [preview?.status, token]);

  const accept = useCallback(async () => {
    setJoining(true);
    setError(false);
    try {
      const { roomId, inviteCode } = await challengesApi.accept(token);
      const params = new URLSearchParams({
        utm_source: 'challenge',
        utm_medium: 'invite',
      });
      if (inviteCode) params.set('inviteCode', inviteCode);
      router.push(`${routes.gameRoom(roomId)}?${params.toString()}`);
    } catch {
      setError(true);
      setJoining(false);
    }
  }, [router, routes, token]);

  const status = preview?.status ?? 'missing';
  const vars = { game: gameName };

  return (
    <main
      className="mx-auto flex min-h-[70vh] w-full max-w-lg flex-col justify-center gap-5 px-4 py-10"
      data-testid="challenge-landing"
      data-status={status}
    >
      <section className="rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-6 shadow-lg backdrop-blur">
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--textSecondary)]">
          {t('referrals.challenge.eyebrow')}
        </p>

        {preview?.status === 'open' ? (
          <>
            <h1 className="text-2xl font-bold text-[var(--text)]">
              {preview.inviterName
                ? t('referrals.challenge.titleNamed', {
                    ...vars,
                    name: preview.inviterName,
                  })
                : t('referrals.challenge.titleAnon', vars)}
            </h1>
            <p className="mt-2 text-sm text-[var(--textSecondary)]">
              {t('referrals.challenge.subtitle')}
            </p>

            <Button
              variant="play"
              size="lg"
              fullWidth
              loading={joining}
              onClick={accept}
              className="mt-5"
              data-testid="challenge-accept"
            >
              {joining
                ? t('referrals.challenge.accepting')
                : t('referrals.challenge.accept')}
            </Button>
            {error && (
              <p
                role="alert"
                className="mt-3 text-sm text-[var(--errorFg)]"
                data-testid="challenge-error"
              >
                {t('referrals.challenge.error')}
              </p>
            )}
          </>
        ) : (
          <ClosedState
            status={status}
            gameId={preview?.gameId ?? null}
            gameName={gameName}
          />
        )}
      </section>

      {preview?.status === 'open' && (
        <section
          aria-labelledby="challenge-steps"
          className="rounded-2xl border border-[var(--glassBorder)] p-5"
        >
          <h2
            id="challenge-steps"
            className="mb-3 text-sm font-semibold text-[var(--text)]"
          >
            {t('referrals.challenge.stepsTitle')}
          </h2>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-[var(--textSecondary)]">
            <li>{t('referrals.challenge.step1')}</li>
            <li>{t('referrals.challenge.step2')}</li>
            <li>{t('referrals.challenge.step3')}</li>
          </ol>
          <p className="mt-3 text-xs text-[var(--textSecondary)]">
            {t('referrals.challenge.guestNote')}
          </p>
        </section>
      )}
    </main>
  );
}

function ClosedState({
  status,
  gameId,
  gameName,
}: {
  status: string;
  gameId: string | null;
  gameName: string;
}) {
  const { t } = useTranslation();
  const routes = useRoutes();
  const key =
    status === 'ended'
      ? 'ended'
      : status === 'expired'
        ? 'expired'
        : 'notFound';
  const canPlay = gameId !== null;
  return (
    <>
      <h1 className="text-2xl font-bold text-[var(--text)]">
        {t(`referrals.challenge.${key}Title`)}
      </h1>
      <p className="mt-2 text-sm text-[var(--textSecondary)]">
        {t(`referrals.challenge.${key}Body`, { game: gameName })}
      </p>
      <Link
        href={canPlay ? routes.gameDetail(gameId) : routes.games}
        className="mt-5 block"
      >
        <Button variant="play" size="lg" fullWidth>
          {canPlay
            ? t('referrals.challenge.playOwn', { game: gameName })
            : t('referrals.challenge.browseGames')}
        </Button>
      </Link>
    </>
  );
}
