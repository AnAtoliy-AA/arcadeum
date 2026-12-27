'use client';

import { useState } from 'react';
import { useQuery, type UseQueryResult } from '@/shared/hooks/useQuery';
import {
  Badge,
  Button,
  EmptyState,
  GlassCard,
  Notice,
  PageTitle,
  Spinner,
} from '@arcadeum/ui';
import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { useRoutes } from '@/shared/config/useRoutes';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { formatSafeDate } from '@/shared/lib/date';
import { moderationApi } from '../api';
import type { Decision, MyReport, ReportOutcome } from '../types';
import { DecisionCard } from './DecisionCard';
import { RestrictedBanner } from './RestrictedBanner';
import { useModT } from './useModT';

type Load<T> =
  { state: 'loading' } | { state: 'error' } | { state: 'ready'; data: T };

function toLoad<T>(q: UseQueryResult<T>, map: (d: T) => T = (d) => d): Load<T> {
  if (q.error) return { state: 'error' };
  if (q.isLoading || q.data === null) return { state: 'loading' };
  return { state: 'ready', data: map(q.data) };
}

const OUTCOME_BADGE: Record<ReportOutcome, 'info' | 'success' | 'neutral'> = {
  pending: 'info',
  action_taken: 'success',
  no_action: 'neutral',
};
const DATE_OPTS: Intl.DateTimeFormatOptions = { dateStyle: 'medium' };

/** "Reports and decisions": the user's reports and DSA statements of reasons. */
export function ModerationCenterView({
  restricted = false,
}: {
  /** Banned account in a restricted session (appeal only). */
  restricted?: boolean;
}) {
  const t = useModT();
  const { snapshot, hydrated } = useSessionTokens();
  const token = snapshot.accessToken;
  const routes = useRoutes();
  const enabled = hydrated && !!token;
  const reportsQ = useQuery<MyReport[]>({
    queryKey: ['moderation', 'reports', 'mine'],
    queryFn: ({ signal }) =>
      moderationApi.listMyReports({ token: token || undefined, signal }),
    enabled,
  });
  const decisionsQ = useQuery<Decision[]>({
    queryKey: ['moderation', 'decisions'],
    queryFn: ({ signal }) =>
      moderationApi.listMyDecisions({ token: token || undefined, signal }),
    enabled,
  });
  // Decisions updated locally after an appeal, keyed by id.
  const [updated, setUpdated] = useState<Record<string, Decision>>({});
  const replaceDecision = (d: Decision) =>
    setUpdated((prev) => ({ ...prev, [d.id]: d }));
  const load = () => {
    void reportsQ.refetch();
    void decisionsQ.refetch();
  };
  const reports: Load<MyReport[]> = toLoad(reportsQ);
  const decisions: Load<Decision[]> = toLoad(decisionsQ, (list) =>
    list.map((d) => updated[d.id] ?? d),
  );

  const retry = (
    <Button variant="secondary" size="sm" onClick={load}>
      {t('center.retry')}
    </Button>
  );

  if (hydrated && !token) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-10">
        <EmptyState icon="🔒" message={t('center.signIn')} />
        <LinkButton href={routes.auth} variant="primary">
          {t('center.signInAction')}
        </LinkButton>
      </div>
    );
  }

  return (
    <div
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6"
      data-testid="moderation-center"
    >
      {restricted && <RestrictedBanner />}
      <header className="flex flex-col gap-1">
        <PageTitle size="lg" gradient>
          {t('center.title')}
        </PageTitle>
        <p className="m-0 text-sm text-[var(--neutral)]">
          {t('center.subtitle')}
        </p>
      </header>

      <section aria-labelledby="mod-decisions" className="flex flex-col gap-3">
        <h2 id="mod-decisions" className="m-0 text-lg font-semibold">
          {t('center.decisionsTitle')}
        </h2>
        {decisions.state === 'loading' ? (
          <Spinner aria-label={t('center.loading')} />
        ) : decisions.state === 'error' ? (
          <Notice tone="danger" role="alert">
            <div className="flex flex-wrap items-center gap-3">
              {t('center.error')} {retry}
            </div>
          </Notice>
        ) : decisions.data.length === 0 ? (
          <EmptyState message={t('center.decisionsEmpty')} />
        ) : (
          decisions.data.map((d) => (
            <DecisionCard key={d.id} decision={d} onUpdated={replaceDecision} />
          ))
        )}
      </section>

      <section aria-labelledby="mod-reports" className="flex flex-col gap-3">
        <h2 id="mod-reports" className="m-0 text-lg font-semibold">
          {t('center.reportsTitle')}
        </h2>
        {reports.state === 'loading' ? (
          <Spinner aria-label={t('center.loading')} />
        ) : reports.state === 'error' ? (
          <Notice tone="danger" role="alert">
            <div className="flex flex-wrap items-center gap-3">
              {t('center.error')} {retry}
            </div>
          </Notice>
        ) : reports.data.length === 0 ? (
          <EmptyState message={t('center.reportsEmpty')} />
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {reports.data.map((r) => (
              <li key={r.id}>
                <GlassCard
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                  data-testid="my-report"
                >
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-semibold">
                      {t(`center.targetTypes.${r.targetType}`)} ·{' '}
                      {t(`reasons.${r.reason}`)}
                    </span>
                    <span className="text-xs text-[var(--neutral)]">
                      {t('center.reference')}: {r.reference} ·{' '}
                      {r.resolvedAt
                        ? t('center.resolvedOn', {
                            date: formatSafeDate(r.resolvedAt, DATE_OPTS),
                          })
                        : t('center.submittedOn', {
                            date: formatSafeDate(r.createdAt, DATE_OPTS),
                          })}
                    </span>
                  </div>
                  <Badge variant={OUTCOME_BADGE[r.outcome]}>
                    {t(`center.outcome.${r.outcome}`)}
                  </Badge>
                </GlassCard>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
