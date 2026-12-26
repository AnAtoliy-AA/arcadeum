'use client';

import { useId, useState } from 'react';
import {
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Notice,
  Select,
  TextArea,
} from '@arcadeum/ui';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { moderationApi } from '../api';
import { useModerationStore } from '../store/moderationStore';
import { REPORT_REASONS, type ReportReason, type ReportTarget } from '../types';
import { classifyReportError } from '../lib/reportErrors';
import { useModT, type ModT } from './useModT';

const MAX_DETAILS = 1000;

type Result =
  | { kind: 'success'; reference: string; duplicate: boolean }
  | { kind: 'error'; message: string };

/**
 * Global report dialog. Opened through `useModerationStore().openReport`
 * from any chat row, profile or room; mounted once per page that offers
 * reporting. `roomId` fills in the room for room chat messages.
 */
export function ReportDialog({ roomId }: { roomId?: string }) {
  const target = useModerationStore((s) => s.reportTarget);
  const close = useModerationStore((s) => s.closeReport);
  if (!target) return null;
  // Remount per target so the form resets between reports.
  return (
    <ReportDialogForm
      key={`${target.targetType}:${target.targetId}`}
      target={{ ...target, roomId: target.roomId ?? roomId }}
      onClose={close}
    />
  );
}

function ReportDialogForm({
  target,
  onClose,
}: {
  target: ReportTarget;
  onClose: () => void;
}) {
  const t = useModT();
  const titleId = useId();
  const detailsId = useId();
  const hintId = useId();
  const blockId = useId();
  const { snapshot } = useSessionTokens();
  const addBlocked = useModerationStore((s) => s.addBlocked);

  const [reason, setReason] = useState<ReportReason | ''>('');
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(false);
  const [pending, setPending] = useState(false);
  const [reasonError, setReasonError] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const title = target.subjectName
    ? t('report.title', { name: target.subjectName })
    : t('report.titleGeneric');

  const submit = async () => {
    if (!reason) {
      setReasonError(true);
      return;
    }
    setPending(true);
    setResult(null);
    const token = snapshot.accessToken || undefined;
    try {
      const res = await moderationApi.createReport(
        {
          targetType: target.targetType,
          targetId: target.targetId,
          roomId: target.roomId,
          reason,
          details: details.trim() || undefined,
        },
        { token },
      );
      if (alsoBlock && target.blockUserId) {
        await moderationApi.blockUser(target.blockUserId, { token });
        addBlocked(target.blockUserId);
      }
      setResult({
        kind: 'success',
        reference: res.reference,
        duplicate: res.duplicate,
      });
    } catch (err) {
      const kind = classifyReportError(err);
      setResult({
        kind: 'error',
        message: kind === 'limit' ? t('report.limit') : t('report.error'),
      });
    } finally {
      setPending(false);
    }
  };

  const done = result?.kind === 'success';

  return (
    <Modal open onClose={onClose} ariaLabelledBy={titleId}>
      <ModalContent maxWidth={480} data-testid="report-dialog">
        <ModalHeader onClose={onClose} closeLabel={t('report.close')}>
          <ModalTitle id={titleId}>{title}</ModalTitle>
        </ModalHeader>
        <ModalBody>
          {done ? (
            <Notice tone="success" data-testid="report-success">
              {result.duplicate
                ? t('report.duplicate', { reference: result.reference })
                : t('report.success', { reference: result.reference })}
            </Notice>
          ) : (
            <ReportFields
              t={t}
              target={target}
              reason={reason}
              onReason={(r) => {
                setReason(r);
                setReasonError(false);
              }}
              reasonError={reasonError}
              details={details}
              onDetails={setDetails}
              alsoBlock={alsoBlock}
              onAlsoBlock={setAlsoBlock}
              ids={{ detailsId, hintId, blockId }}
            />
          )}
          {result?.kind === 'error' ? (
            <Notice tone="danger" className="mt-3" data-testid="report-error">
              {result.message}
            </Notice>
          ) : null}
        </ModalBody>
        <ModalFooter>
          {done ? (
            <Button onClick={onClose} data-testid="report-done">
              {t('report.close')}
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={onClose}>
                {t('report.cancel')}
              </Button>
              <Button
                variant="danger"
                onClick={() => void submit()}
                disabled={pending}
                data-testid="report-submit"
              >
                {pending ? t('report.submitting') : t('report.submit')}
              </Button>
            </>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function ReportFields({
  t,
  target,
  reason,
  onReason,
  reasonError,
  details,
  onDetails,
  alsoBlock,
  onAlsoBlock,
  ids,
}: {
  t: ModT;
  target: ReportTarget;
  reason: ReportReason | '';
  onReason: (r: ReportReason) => void;
  reasonError: boolean;
  details: string;
  onDetails: (v: string) => void;
  alsoBlock: boolean;
  onAlsoBlock: (v: boolean) => void;
  ids: { detailsId: string; hintId: string; blockId: string };
}) {
  const options = REPORT_REASONS.map((r) => ({
    value: r,
    label: t(`reasons.${r}`),
  }));
  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 text-sm text-[var(--neutral)]">{t('report.intro')}</p>
      {target.preview ? (
        <figure className="m-0 rounded-xl border border-[var(--border)] bg-[var(--glassBg)] p-3">
          <figcaption className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--neutral)]">
            {t('report.preview')}
          </figcaption>
          <blockquote className="m-0 break-words text-sm">
            {target.preview}
          </blockquote>
        </figure>
      ) : null}
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">{t('report.reasonLabel')}</span>
        <Select
          aria-label={t('report.reasonLabel')}
          value={reason}
          onValueChange={(v) => onReason(v as ReportReason)}
          options={[
            { value: '', label: t('report.reasonPlaceholder') },
            ...options,
          ].filter((o) => o.value !== '' || !reason)}
          error={reasonError}
          fullWidth
          data-testid="report-reason"
        />
        {reasonError ? (
          <span role="alert" className="text-xs text-[var(--errorFg)]">
            {t('report.reasonRequired')}
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={ids.detailsId} className="text-sm font-semibold">
          {t('report.detailsLabel')}
        </label>
        <TextArea
          id={ids.detailsId}
          value={details}
          onChange={(e) => onDetails(e.target.value.slice(0, MAX_DETAILS))}
          rows={4}
          fullWidth
          aria-describedby={ids.hintId}
          data-testid="report-details"
        />
        <span id={ids.hintId} className="text-xs text-[var(--neutral)]">
          {t('report.detailsHint', { max: MAX_DETAILS })}
        </span>
      </div>
      {target.blockUserId ? (
        <Checkbox
          id={ids.blockId}
          checked={alsoBlock}
          onCheckedChange={onAlsoBlock}
          label={t('report.alsoBlock')}
          testId="report-also-block"
        />
      ) : null}
    </div>
  );
}
