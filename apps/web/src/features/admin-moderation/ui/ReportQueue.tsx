'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  Notice,
  Select,
  Spinner,
} from '@arcadeum/ui';
import { formatSafeDate } from '@/shared/lib/date';
import { REPORT_REASONS, type ReportStatus } from '@/features/moderation/types';
import { listReportsAction } from '../server/moderation.actions';
import {
  ADMIN_TARGET_TYPES,
  type AdminReportFilters,
  type AdminReportsPage,
} from '../server/moderation.types';
import { ReportDetail } from './ReportDetail';
import { useAdminModT } from './useAdminModT';

const STATUSES: ReportStatus[] = ['open', 'actioned', 'dismissed'];
const DT: Intl.DateTimeFormatOptions = { dateStyle: 'medium' };

type State =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; page: AdminReportsPage };

export function ReportQueue({ initial }: { initial: AdminReportsPage | null }) {
  const t = useAdminModT();
  const [filters, setFilters] = useState<AdminReportFilters>({
    status: 'open',
    page: 1,
  });
  const [state, setState] = useState<State>(
    initial ? { kind: 'ready', page: initial } : { kind: 'loading' },
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  // Skip the first fetch when the page was rendered with SSR data.
  const skipFirst = useRef(initial !== null);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    if (skipFirst.current) {
      skipFirst.current = false;
      return;
    }
    let cancelled = false;
    void listReportsAction(filters).then((res) => {
      if (cancelled) return;
      setState(res.ok ? { kind: 'ready', page: res.data } : { kind: 'error' });
    });
    return () => {
      cancelled = true;
    };
  }, [filters, reloadKey]);

  const setFilter = (patch: Partial<AdminReportFilters>) =>
    setFilters((f) => ({ ...f, ...patch, page: patch.page ?? 1 }));

  const all = { value: '', label: t('admin.filters.all') };
  const pages =
    state.kind === 'ready'
      ? Math.max(1, Math.ceil(state.page.total / state.page.limit))
      : 1;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="grid gap-2 sm:grid-cols-3">
          <Select
            aria-label={t('admin.filters.status')}
            value={filters.status ?? ''}
            onValueChange={(v) =>
              setFilter({
                status: (v || undefined) as ReportStatus | undefined,
              })
            }
            options={[
              all,
              ...STATUSES.map((s) => ({
                value: s,
                label:
                  state.kind === 'ready'
                    ? `${t(`admin.statuses.${s}`)} (${state.page.counts[s]})`
                    : t(`admin.statuses.${s}`),
              })),
            ]}
            size="sm"
            fullWidth
            data-testid="moderation-filter-status"
          />
          <Select
            aria-label={t('admin.filters.type')}
            value={filters.targetType ?? ''}
            onValueChange={(v) =>
              setFilter({
                targetType: (v ||
                  undefined) as AdminReportFilters['targetType'],
              })
            }
            options={[
              all,
              ...ADMIN_TARGET_TYPES.map((x) => ({
                value: x,
                label: t(`center.targetTypes.${x}`),
              })),
            ]}
            size="sm"
            fullWidth
          />
          <Select
            aria-label={t('admin.filters.reason')}
            value={filters.reason ?? ''}
            onValueChange={(v) =>
              setFilter({
                reason: (v || undefined) as AdminReportFilters['reason'],
              })
            }
            options={[
              all,
              ...REPORT_REASONS.map((r) => ({
                value: r,
                label: t(`reasons.${r}`),
              })),
            ]}
            size="sm"
            fullWidth
          />
        </div>

        {state.kind === 'loading' ? (
          <Spinner aria-label={t('admin.queue.loading')} />
        ) : state.kind === 'error' ? (
          <Notice tone="danger" role="alert">
            <div className="flex flex-wrap items-center gap-3">
              {t('admin.queue.error')}
              <Button variant="secondary" size="sm" onClick={reload}>
                {t('admin.queue.retry')}
              </Button>
            </div>
          </Notice>
        ) : state.page.items.length === 0 ? (
          <EmptyState message={t('admin.queue.empty')} />
        ) : (
          <ul
            className="m-0 flex list-none flex-col gap-2 p-0"
            data-testid="moderation-queue"
          >
            {state.page.items.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setSelected(r.id)}
                  aria-pressed={selected === r.id}
                  className={[
                    'flex w-full cursor-pointer flex-col gap-1 rounded-xl border bg-[var(--glassBg)] p-3 text-left text-[var(--color)] transition-colors',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary)]',
                    selected === r.id
                      ? 'border-[var(--primary)]'
                      : 'border-[var(--border)] hover:border-[var(--primary)]',
                  ].join(' ')}
                  data-testid="moderation-queue-item"
                >
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold">
                      {t(`center.targetTypes.${r.targetType}`)} ·{' '}
                      {t(`reasons.${r.reason}`)}
                    </span>
                    <Badge
                      variant={r.status === 'open' ? 'warning' : 'neutral'}
                    >
                      {t(`admin.statuses.${r.status}`)}
                    </Badge>
                  </span>
                  <span className="truncate text-xs text-[var(--neutral)]">
                    {r.reference} · {formatSafeDate(r.createdAt, DT)} ·{' '}
                    {r.reporterId
                      ? t('admin.queue.reporter', {
                          name: r.reporterName ?? t('admin.queue.unknownUser'),
                        })
                      : t('admin.queue.anonymous')}
                    {r.targetUserId
                      ? ` · ${t('admin.queue.against', {
                          name:
                            r.targetUserName ?? t('admin.queue.unknownUser'),
                        })}`
                      : ''}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {state.kind === 'ready' && pages > 1 ? (
          <nav className="flex items-center justify-between gap-2 text-sm">
            <Button
              variant="secondary"
              size="sm"
              disabled={(filters.page ?? 1) <= 1}
              onClick={() => setFilter({ page: (filters.page ?? 1) - 1 })}
            >
              {t('admin.queue.prev')}
            </Button>
            <span>
              {t('admin.queue.page', { page: filters.page ?? 1, pages })}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={(filters.page ?? 1) >= pages}
              onClick={() => setFilter({ page: (filters.page ?? 1) + 1 })}
            >
              {t('admin.queue.next')}
            </Button>
          </nav>
        ) : null}
      </div>

      <div className="min-w-0">
        {selected ? (
          <ReportDetail key={selected} reportId={selected} onChanged={reload} />
        ) : (
          <EmptyState message={t('admin.detail.select')} />
        )}
      </div>
    </div>
  );
}
