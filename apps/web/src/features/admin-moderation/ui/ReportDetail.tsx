'use client';

import { useEffect, useId, useState } from 'react';
import {
  Badge,
  Button,
  GlassCard,
  Notice,
  Spinner,
  TextArea,
} from '@arcadeum/ui';
import { formatSafeDate } from '@/shared/lib/date';
import {
  addNoteAction,
  getAuditAction,
  getReportAction,
} from '../server/moderation.actions';
import type { AdminReport, AuditEntry } from '../server/moderation.types';
import { ActionForm } from './ActionForm';
import { useAdminModT, type AdminModT } from './useAdminModT';

const DT: Intl.DateTimeFormatOptions = {
  dateStyle: 'medium',
  timeStyle: 'short',
};

type State =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; report: AdminReport; audit: AuditEntry[] };

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--neutral)]">
        {label}
      </dt>
      <dd className="m-0 break-words text-sm">{value}</dd>
    </div>
  );
}

function NoticeBlock({ report, t }: { report: AdminReport; t: AdminModT }) {
  const n = report.notice;
  if (!n) return null;
  const yesNo = (v: boolean) =>
    v ? t('admin.detail.notice.yes') : t('admin.detail.notice.no');
  return (
    <section className="flex flex-col gap-2">
      <h3 className="m-0 text-sm font-semibold">
        {t('admin.detail.notice.title')}
      </h3>
      <dl className="m-0 grid gap-2 sm:grid-cols-2">
        <Field label={t('admin.detail.notice.name')} value={n.name ?? '-'} />
        <Field label={t('admin.detail.notice.email')} value={n.email ?? '-'} />
        <Field label={t('admin.detail.notice.location')} value={n.location} />
        <Field
          label={t('admin.detail.notice.authority')}
          value={yesNo(n.isAuthority)}
        />
        <Field
          label={t('admin.detail.notice.goodFaith')}
          value={yesNo(n.goodFaith)}
        />
      </dl>
    </section>
  );
}

/** Full view of one report: evidence, notes, audit trail and actions. */
export function ReportDetail({
  reportId,
  onChanged,
}: {
  reportId: string;
  onChanged: () => void;
}) {
  const t = useAdminModT();
  const noteId = useId();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [note, setNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      getReportAction(reportId),
      getAuditAction(reportId),
    ]).then(([r, a]) => {
      if (cancelled) return;
      setState(
        r.ok
          ? { kind: 'ready', report: r.data, audit: a.ok ? a.data : [] }
          : { kind: 'error' },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [reportId]);

  if (state.kind === 'loading') {
    return <Spinner aria-label={t('admin.detail.loading')} />;
  }
  if (state.kind === 'error') {
    return (
      <Notice tone="danger" role="alert">
        {t('admin.detail.error')}
      </Notice>
    );
  }
  const { report, audit } = state;

  const refreshAudit = async (updated: AdminReport) => {
    const a = await getAuditAction(updated.id);
    setState({ kind: 'ready', report: updated, audit: a.ok ? a.data : audit });
    onChanged();
  };

  const saveNote = async () => {
    if (!note.trim()) return;
    setSavingNote(true);
    const res = await addNoteAction(report.id, note.trim());
    setSavingNote(false);
    if (res.ok) {
      setNote('');
      await refreshAudit(res.data);
    }
  };

  return (
    <GlassCard
      className="flex flex-col gap-5 p-4 sm:p-5"
      data-testid="moderation-report-detail"
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col">
          <span className="text-base font-semibold">
            {t(`center.targetTypes.${report.targetType}`)} ·{' '}
            {t(`reasons.${report.reason}`)}
          </span>
          <span className="text-xs text-[var(--neutral)]">
            {report.reference} · {formatSafeDate(report.createdAt, DT)}
          </span>
        </div>
        <Badge variant={report.status === 'open' ? 'warning' : 'neutral'}>
          {t(`admin.statuses.${report.status}`)}
        </Badge>
      </header>

      {report.relatedOpenCount ? (
        <Notice tone="warning">
          {t('admin.queue.related', { count: report.relatedOpenCount })}
        </Notice>
      ) : null}

      {report.snapshot ? (
        <section className="flex flex-col gap-1">
          <h3 className="m-0 text-sm font-semibold">
            {t('admin.detail.snapshot')}
          </h3>
          <blockquote
            className="m-0 whitespace-pre-wrap break-words rounded-xl border border-[var(--border)] bg-[var(--glassBg)] p-3 text-sm"
            data-testid="moderation-snapshot"
          >
            {report.snapshot.content ??
              report.snapshot.displayName ??
              report.snapshot.username ??
              report.snapshot.roomName ??
              '-'}
          </blockquote>
          <span className="text-xs text-[var(--neutral)]">
            {[report.snapshot.senderName, report.snapshot.roomName]
              .filter(Boolean)
              .join(' · ')}{' '}
            {t('admin.detail.capturedAt', {
              date: formatSafeDate(report.snapshot.capturedAt, DT),
            })}
          </span>
        </section>
      ) : null}

      <NoticeBlock report={report} t={t} />

      <section className="flex flex-col gap-1">
        <h3 className="m-0 text-sm font-semibold">
          {t('admin.detail.details')}
        </h3>
        <p className="m-0 whitespace-pre-wrap break-words text-sm">
          {report.details || t('admin.detail.noDetails')}
        </p>
      </section>

      {report.status === 'open' ? (
        <ActionForm report={report} onDone={(u) => void refreshAudit(u)} />
      ) : report.resolution ? (
        <Notice tone="info">
          {t('admin.detail.resolved', {
            action: t(`admin.action.actions.${report.resolution.action}`),
            date: formatSafeDate(report.resolution.resolvedAt, DT),
          })}
        </Notice>
      ) : null}

      <section className="flex flex-col gap-2">
        <h3 className="m-0 text-sm font-semibold">{t('admin.detail.notes')}</h3>
        {report.notes.length === 0 ? (
          <p className="m-0 text-sm text-[var(--neutral)]">
            {t('admin.detail.noNotes')}
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {report.notes.map((n, i) => (
              <li key={`${n.createdAt}-${i}`} className="text-sm">
                <span className="text-xs text-[var(--neutral)]">
                  {formatSafeDate(n.createdAt, DT)}
                </span>
                <p className="m-0 whitespace-pre-wrap">{n.text}</p>
              </li>
            ))}
          </ul>
        )}
        <label htmlFor={noteId} className="text-sm font-semibold">
          {t('admin.detail.noteLabel')}
        </label>
        <TextArea
          id={noteId}
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 2000))}
          rows={2}
          fullWidth
        />
        <div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void saveNote()}
            disabled={savingNote || !note.trim()}
          >
            {t('admin.detail.saveNote')}
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="m-0 text-sm font-semibold">{t('admin.detail.audit')}</h3>
        {audit.length === 0 ? (
          <p className="m-0 text-sm text-[var(--neutral)]">
            {t('admin.detail.noAudit')}
          </p>
        ) : (
          <ul
            className="m-0 flex list-none flex-col gap-1 p-0 text-xs"
            data-testid="moderation-audit"
          >
            {audit.map((a) => (
              <li key={a.id}>
                <span className="text-[var(--neutral)]">
                  {formatSafeDate(a.createdAt, DT)}
                </span>{' '}
                <code>{a.action}</code> · {a.actorId}
              </li>
            ))}
          </ul>
        )}
      </section>
    </GlassCard>
  );
}
