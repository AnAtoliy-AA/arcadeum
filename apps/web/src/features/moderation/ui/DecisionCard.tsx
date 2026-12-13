'use client';

import { useId, useState } from 'react';
import { Badge, Button, GlassCard, Notice, TextArea } from '@arcadeum/ui';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { formatSafeDate } from '@/shared/lib/date';
import { moderationApi } from '../api';
import type { Decision } from '../types';
import { useModT } from './useModT';

const MAX_APPEAL = 2000;
const DATE_OPTS: Intl.DateTimeFormatOptions = { dateStyle: 'medium' };

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <dt className="min-w-44 text-xs font-semibold uppercase tracking-wide text-[var(--neutral)]">
        {label}
      </dt>
      <dd className="m-0 break-words text-sm">{value}</dd>
    </div>
  );
}

/** One moderation decision rendered as a DSA Art. 17 statement of reasons. */
export function DecisionCard({
  decision,
  onUpdated,
}: {
  decision: Decision;
  onUpdated: (d: Decision) => void;
}) {
  const t = useModT();
  const appealId = useId();
  const hintId = useId();
  const { snapshot } = useSessionTokens();
  const [text, setText] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [sent, setSent] = useState(false);

  // Captured once per mount: render must stay pure.
  const [now] = useState(() => Date.now());
  const windowOpen = new Date(decision.appealDeadline).getTime() > now;
  const canAppeal = decision.appealStatus === 'none' && windowOpen;

  const duration =
    decision.action === 'mute' || decision.action === 'ban'
      ? decision.until
        ? t('center.until', { date: formatSafeDate(decision.until, DATE_OPTS) })
        : t('center.permanent')
      : t('center.notApplicable');

  const submit = async () => {
    if (!text.trim()) return;
    setPending(true);
    setError(false);
    try {
      const updated = await moderationApi.appeal(decision.id, text.trim(), {
        token: snapshot.accessToken || undefined,
      });
      setSent(true);
      onUpdated(updated);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <GlassCard
      className="flex flex-col gap-4 p-4 sm:p-5"
      data-testid="decision-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-base font-semibold">
          {t(`center.actions.${decision.action}`)}
        </h3>
        <div className="flex flex-wrap gap-2">
          <Badge variant={decision.active ? 'warning' : 'neutral'}>
            {decision.active ? t('center.active') : t('center.ended')}
          </Badge>
          {decision.appealStatus !== 'none' ? (
            <Badge variant="info">
              {t(`center.appealStatus.${decision.appealStatus}`)}
            </Badge>
          ) : null}
        </div>
      </div>

      <section aria-label={t('center.statementTitle')}>
        <p className="m-0 mb-3 whitespace-pre-wrap text-sm">
          {decision.statement}
        </p>
        <dl className="m-0 flex flex-col gap-2">
          <Row
            label={t('center.groundLabel')}
            value={t(`center.grounds.${decision.ground}`)}
          />
          {decision.groundReference ? (
            <Row
              label={t('center.groundReferenceLabel')}
              value={decision.groundReference}
            />
          ) : null}
          {decision.contentSnapshot ? (
            <Row
              label={t('center.contentLabel')}
              value={decision.contentSnapshot}
            />
          ) : null}
          <Row label={t('center.durationLabel')} value={duration} />
          <Row
            label={t('center.automatedLabel')}
            value={
              decision.automated
                ? t('center.automatedYes')
                : t('center.automatedNo')
            }
          />
        </dl>
      </section>

      {decision.appealResolutionNote ? (
        <Notice tone="info">
          <strong>{t('center.resolutionNote')}: </strong>
          {decision.appealResolutionNote}
        </Notice>
      ) : null}

      <p className="m-0 text-xs text-[var(--neutral)]">{t('center.redress')}</p>

      {sent ? (
        <Notice tone="success" data-testid="appeal-sent">
          {t('center.appealSent')}
        </Notice>
      ) : canAppeal ? (
        <div className="flex flex-col gap-2">
          <label htmlFor={appealId} className="text-sm font-semibold">
            {t('center.appealTitle')}
          </label>
          <TextArea
            id={appealId}
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX_APPEAL))}
            rows={4}
            fullWidth
            aria-describedby={hintId}
            data-testid="appeal-text"
          />
          <span id={hintId} className="text-xs text-[var(--neutral)]">
            {t('center.appealHint', { max: MAX_APPEAL })}{' '}
            {t('center.appealDeadline', {
              date: formatSafeDate(decision.appealDeadline, DATE_OPTS),
            })}
          </span>
          {error ? (
            <Notice tone="danger" role="alert">
              {t('center.appealError')}
            </Notice>
          ) : null}
          <div>
            <Button
              onClick={() => void submit()}
              disabled={pending || !text.trim()}
              data-testid="appeal-submit"
            >
              {pending ? t('center.appealSending') : t('center.appealSubmit')}
            </Button>
          </div>
        </div>
      ) : decision.appealStatus === 'none' ? (
        <p className="m-0 text-sm">{t('center.appealClosed')}</p>
      ) : null}
    </GlassCard>
  );
}
