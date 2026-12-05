'use client';

import { useId, useState } from 'react';
import { Button, Input, Notice, Select, TextArea } from '@arcadeum/ui';
import { actOnReportAction } from '../server/moderation.actions';
import {
  MODERATION_ACTIONS,
  type AdminReport,
  type ModerationAction,
  type ModerationActionInput,
} from '../server/moderation.types';
import type { DecisionGround } from '@/features/moderation/types';
import { useAdminModT } from './useAdminModT';

const GROUNDS: DecisionGround[] = ['terms_violation', 'illegal_content'];

type Feedback = { tone: 'success' | 'danger'; text: string } | null;

/** Pure validation, exported for tests. Returns an i18n key or null. */
export function validateAction(
  input: ModerationActionInput,
  needsUser: boolean,
): string | null {
  if (input.action === 'dismiss') return null;
  if (input.action === 'mute' && !input.durationHours) {
    return 'admin.action.durationRequired';
  }
  if (!input.statement?.trim()) return 'admin.action.statementRequired';
  if (needsUser && !input.targetUserId) return 'admin.action.errors.validation';
  return null;
}

export function ActionForm({
  report,
  onDone,
}: {
  report: AdminReport;
  onDone: (updated: AdminReport) => void;
}) {
  const t = useAdminModT();
  const ids = {
    duration: useId(),
    statement: useId(),
    ref: useId(),
    user: useId(),
    note: useId(),
  };
  const [action, setAction] = useState<ModerationAction>('dismiss');
  const [duration, setDuration] = useState('');
  const [statement, setStatement] = useState('');
  const [ground, setGround] = useState<DecisionGround>(
    report.targetType === 'illegal_content_notice'
      ? 'illegal_content'
      : 'terms_violation',
  );
  const [groundReference, setGroundReference] = useState('');
  const [targetUserId, setTargetUserId] = useState('');
  const [note, setNote] = useState('');
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const sanction = action !== 'dismiss';
  const needsUser = sanction && !report.targetUserId;
  const showDuration = action === 'mute' || action === 'ban';

  const submit = async () => {
    const input: ModerationActionInput = {
      action,
      ...(showDuration && duration ? { durationHours: Number(duration) } : {}),
      ...(sanction
        ? {
            statement: statement.trim(),
            ground,
            groundReference: groundReference.trim() || undefined,
          }
        : {}),
      ...(needsUser ? { targetUserId: targetUserId.trim() } : {}),
      ...(note.trim() ? { note: note.trim() } : {}),
    };
    const invalid = validateAction(input, needsUser);
    if (invalid) {
      setFeedback({ tone: 'danger', text: t(invalid) });
      return;
    }
    setPending(true);
    setFeedback(null);
    const res = await actOnReportAction(report.id, input);
    setPending(false);
    if (res.ok) {
      setFeedback({ tone: 'success', text: t('admin.action.success') });
      onDone(res.data);
    } else {
      setFeedback({
        tone: 'danger',
        text: t(`admin.action.errors.${res.error}`),
      });
    }
  };

  return (
    <section
      aria-labelledby={`${ids.note}-title`}
      className="flex flex-col gap-3"
      data-testid="moderation-action-form"
    >
      <h3 id={`${ids.note}-title`} className="m-0 text-base font-semibold">
        {t('admin.action.title')}
      </h3>
      <Select
        aria-label={t('admin.action.actionLabel')}
        value={action}
        onValueChange={(v) => setAction(v as ModerationAction)}
        options={MODERATION_ACTIONS.map((a) => ({
          value: a,
          label: t(`admin.action.actions.${a}`),
        }))}
        fullWidth
        data-testid="moderation-action-select"
      />
      {showDuration ? (
        <label htmlFor={ids.duration} className="flex flex-col gap-1 text-sm">
          <span className="font-semibold">{t('admin.action.duration')}</span>
          <Input
            id={ids.duration}
            type="number"
            min={1}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            data-testid="moderation-duration"
          />
          <span className="text-xs text-[var(--neutral)]">
            {action === 'mute'
              ? t('admin.action.durationHintMute')
              : t('admin.action.durationHintBan')}
          </span>
        </label>
      ) : null}
      {sanction ? (
        <>
          <label
            htmlFor={ids.statement}
            className="flex flex-col gap-1 text-sm"
          >
            <span className="font-semibold">{t('admin.action.statement')}</span>
            <TextArea
              id={ids.statement}
              value={statement}
              onChange={(e) => setStatement(e.target.value.slice(0, 2000))}
              rows={4}
              fullWidth
              data-testid="moderation-statement"
            />
            <span className="text-xs text-[var(--neutral)]">
              {t('admin.action.statementHint')}
            </span>
          </label>
          <Select
            aria-label={t('admin.action.ground')}
            value={ground}
            onValueChange={(v) => setGround(v as DecisionGround)}
            options={GROUNDS.map((g) => ({
              value: g,
              label: t(`admin.action.grounds.${g}`),
            }))}
            fullWidth
          />
          <label htmlFor={ids.ref} className="flex flex-col gap-1 text-sm">
            <span className="font-semibold">
              {t('admin.action.groundReference')}
            </span>
            <Input
              id={ids.ref}
              value={groundReference}
              onChange={(e) => setGroundReference(e.target.value.slice(0, 300))}
            />
          </label>
        </>
      ) : null}
      {needsUser ? (
        <label htmlFor={ids.user} className="flex flex-col gap-1 text-sm">
          <span className="font-semibold">
            {t('admin.action.targetUserId')}
          </span>
          <Input
            id={ids.user}
            value={targetUserId}
            onChange={(e) => setTargetUserId(e.target.value)}
            data-testid="moderation-target-user"
          />
          <span className="text-xs text-[var(--neutral)]">
            {t('admin.action.targetUserIdHint')}
          </span>
        </label>
      ) : null}
      <label htmlFor={ids.note} className="flex flex-col gap-1 text-sm">
        <span className="font-semibold">{t('admin.action.note')}</span>
        <TextArea
          id={ids.note}
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 2000))}
          rows={2}
          fullWidth
        />
      </label>
      {feedback ? (
        <Notice
          tone={feedback.tone}
          role={feedback.tone === 'danger' ? 'alert' : 'status'}
          data-testid="moderation-action-feedback"
        >
          {feedback.text}
        </Notice>
      ) : null}
      <div>
        <Button
          variant={sanction ? 'danger' : 'primary'}
          onClick={() => void submit()}
          disabled={pending}
          data-testid="moderation-action-submit"
        >
          {pending ? t('admin.action.submitting') : t('admin.action.submit')}
        </Button>
      </div>
    </section>
  );
}
