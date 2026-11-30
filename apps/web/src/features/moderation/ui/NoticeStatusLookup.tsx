'use client';

import { useId, useState } from 'react';
import { Button, GlassCard, Input, Notice } from '@arcadeum/ui';
import { ApiError } from '@/shared/lib/api-client';
import { formatSafeDate } from '@/shared/lib/date';
import { moderationApi } from '../api';
import { useModT } from './useModT';

const REF = /^N-[A-Z0-9]{8}$/;

type Result =
  { kind: 'found'; text: string } | { kind: 'notFound' } | { kind: 'error' };

/** Lets a notifier check what happened to their notice (DSA Art. 16(5)). */
export function NoticeStatusLookup({
  initialReference,
}: {
  initialReference: string;
}) {
  const t = useModT();
  const inputId = useId();
  const [reference, setReference] = useState(initialReference);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    const ref = reference.trim().toUpperCase();
    if (!REF.test(ref)) {
      setResult({ kind: 'notFound' });
      return;
    }
    setPending(true);
    try {
      const s = await moderationApi.noticeStatus(ref);
      setResult({
        kind: 'found',
        text: t('notice.statusResult', {
          outcome: t(`center.outcome.${s.outcome}`),
          date: formatSafeDate(s.receivedAt, { dateStyle: 'medium' }),
        }),
      });
    } catch (err) {
      setResult(
        err instanceof ApiError && err.status === 404
          ? { kind: 'notFound' }
          : { kind: 'error' },
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <GlassCard className="flex flex-col gap-3 p-5">
      <h2 className="m-0 text-base font-semibold">{t('notice.statusTitle')}</h2>
      <form
        onSubmit={(e) => void check(e)}
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
        data-testid="notice-status-form"
      >
        <label htmlFor={inputId} className="flex flex-1 flex-col gap-1 text-sm">
          <span className="font-semibold">{t('notice.statusLabel')}</span>
          <Input
            id={inputId}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="N-XXXXXXXX"
            data-testid="notice-status-input"
          />
        </label>
        <Button type="submit" variant="secondary" disabled={pending}>
          {t('notice.statusCta')}
        </Button>
      </form>
      {result ? (
        <Notice
          tone={result.kind === 'found' ? 'info' : 'warning'}
          role="status"
          data-testid="notice-status-result"
        >
          {result.kind === 'found'
            ? result.text
            : result.kind === 'notFound'
              ? t('notice.statusNotFound')
              : t('notice.statusError')}
        </Notice>
      ) : null}
    </GlassCard>
  );
}
