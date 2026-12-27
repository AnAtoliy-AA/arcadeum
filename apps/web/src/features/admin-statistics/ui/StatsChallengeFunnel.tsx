import type { ReactElement } from 'react';
import { GlassCard, Typography } from '@arcadeum/ui';
import type { ChallengeStats } from '../server/challenge-stats.server';

export interface StatsChallengeTranslations {
  title?: string;
  subtitle?: string;
  created?: string;
  accepted?: string;
  completed?: string;
  rewarded?: string;
  payoutLabel?: string;
  empty?: string;
  error?: string;
}

interface StatsChallengeFunnelProps {
  /** Null means the statistics could not be loaded. */
  stats: ChallengeStats | null;
  t?: StatsChallengeTranslations;
}

function pct(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : '-';
}

/** Challenge-a-friend funnel: links -> opened -> friend finished -> rewarded. */
export function StatsChallengeFunnel({
  stats,
  t,
}: StatsChallengeFunnelProps): ReactElement {
  const steps = stats
    ? [
        {
          key: 'created',
          label: t?.created ?? 'Links created',
          n: stats.created,
        },
        {
          key: 'accepted',
          label: t?.accepted ?? 'Opened by a friend',
          n: stats.accepted,
        },
        {
          key: 'completed',
          label: t?.completed ?? 'Friend finished a game',
          n: stats.completed,
        },
        {
          key: 'rewarded',
          label: t?.rewarded ?? 'Inviter rewarded',
          n: stats.rewarded,
        },
      ]
    : [];

  return (
    <GlassCard
      className="flex w-full flex-col gap-4 border border-[var(--borderColor)] p-5"
      data-testid="stats-challenge-funnel"
    >
      <div>
        <Typography variant="subheading" uiSize="sm" weight="700">
          {t?.title ?? 'Friend challenge funnel (30 days)'}
        </Typography>
        <Typography
          variant="body"
          uiSize="sm"
          className="text-[var(--textSecondary)]"
        >
          {t?.subtitle ??
            'From a shared challenge link to a paid inviter reward'}
        </Typography>
      </div>

      {!stats ? (
        <p
          role="alert"
          className="text-sm text-[var(--errorFg)]"
          data-testid="challenge-funnel-error"
        >
          {t?.error ?? 'Challenge statistics are unavailable right now.'}
        </p>
      ) : stats.created === 0 ? (
        <p
          className="text-sm text-[var(--textSecondary)]"
          data-testid="challenge-funnel-empty"
        >
          {t?.empty ?? 'No challenge links were created in the last 30 days.'}
        </p>
      ) : (
        <>
          <ol className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {steps.map((step) => (
              <li
                key={step.key}
                data-testid={`challenge-funnel-${step.key}`}
                className="rounded-xl border border-[var(--glassBorder)] p-3"
              >
                <p className="text-2xl font-bold text-[var(--text)]">
                  {step.n}
                </p>
                <p className="text-xs text-[var(--textSecondary)]">
                  {step.label}
                </p>
                <p className="mt-1 text-xs font-semibold text-[var(--primaryFg)]">
                  {pct(step.n, stats.created)}
                </p>
              </li>
            ))}
          </ol>
          <p className="text-xs text-[var(--textSecondary)]">
            {t?.payoutLabel ?? 'Coins paid to inviters'}: {stats.payout}
          </p>
        </>
      )}
    </GlassCard>
  );
}
