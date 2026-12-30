'use client';

import { useId, useState } from 'react';
import {
  Button,
  GlassCard,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Notice,
  Typography,
} from '@arcadeum/ui';
import type { StreamCommandType } from '../server/stream.types';
import type { StreamT } from './useStreamT';

/**
 * Feedback after every command. `queued` = accepted by the BE while the
 * stream server is offline, so nothing runs it until the server connects.
 */
export interface CommandOutcome {
  kind: 'sent' | 'queued' | 'failed' | 'forbidden';
  type: StreamCommandType;
}

function outcomeText(o: CommandOutcome, t: StreamT): string {
  const command = t(`commands.type.${o.type}`);
  switch (o.kind) {
    case 'sent':
      return t('controls.sentCommand', { command });
    case 'queued': {
      const base = t('controls.queuedCommand', { command });
      if (o.type === 'start') return `${base} ${t('controls.startSaved')}`;
      if (o.type === 'stop') return `${base} ${t('controls.stopSaved')}`;
      return base;
    }
    case 'forbidden':
      return t('controls.forbidden');
    default:
      return t('controls.failed');
  }
}

const OUTCOME_TONE = {
  sent: 'success',
  queued: 'warning',
  failed: 'danger',
  forbidden: 'danger',
} as const;

interface Props {
  phase: 'live' | 'stopping' | 'stopped' | 'killed' | 'offline' | 'starting';
  busy: boolean;
  outcome: CommandOutcome | null;
  onCommand: (type: StreamCommandType, graceful?: boolean) => void;
  onDismissOutcome: () => void;
  t: StreamT;
}

/** Big Start/Stop and Skip buttons. Stop asks for confirmation first. */
export function StreamControls({
  phase,
  busy,
  outcome,
  onCommand,
  onDismissOutcome,
  t,
}: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [graceful, setGraceful] = useState(true);
  const titleId = useId();
  const gracefulId = useId();
  const running =
    phase === 'live' || phase === 'starting' || phase === 'stopping';
  const offline = phase === 'offline';

  return (
    <GlassCard
      className="flex flex-col gap-4 p-4"
      data-testid="stream-controls"
    >
      <Typography variant="heading" level={2} uiSize="lg">
        {t('controls.title')}
      </Typography>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {running ? (
          <Button
            variant="danger"
            size="lg"
            fullWidth
            disabled={busy || phase === 'stopping'}
            onClick={() => setConfirmOpen(true)}
            data-testid="stream-stop"
          >
            {t('controls.stop')}
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={busy}
            onClick={() => onCommand('start')}
            data-testid="stream-start"
          >
            {offline ? t('controls.queueStart') : t('controls.start')}
          </Button>
        )}
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          disabled={busy || phase !== 'live'}
          onClick={() => onCommand('skip')}
          data-testid="stream-skip"
        >
          {t('controls.skip')}
        </Button>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          disabled={busy || !running}
          onClick={() => onCommand('restart_browser')}
          data-testid="stream-restart-browser"
        >
          {t('controls.restartBrowser')}
        </Button>
      </div>
      {offline ? (
        <p
          className="m-0 text-sm text-[var(--warningFg)]"
          data-testid="stream-offline-hint"
        >
          {t('controls.offlineHint')}
        </p>
      ) : null}

      <div
        aria-live="polite"
        data-testid="stream-command-outcome"
        data-kind={outcome?.kind}
      >
        {outcome ? (
          <Notice
            tone={OUTCOME_TONE[outcome.kind]}
            role={
              outcome.kind === 'failed' || outcome.kind === 'forbidden'
                ? 'alert'
                : 'status'
            }
            onDismiss={onDismissOutcome}
            dismissLabel={t('controls.dismiss')}
            data-testid="stream-command-feedback"
          >
            {outcomeText(outcome, t)}
          </Notice>
        ) : null}
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        ariaLabelledBy={titleId}
      >
        <ModalContent maxWidth={440} data-testid="stream-stop-dialog">
          <ModalHeader onClose={() => setConfirmOpen(false)}>
            <ModalTitle id={titleId}>{t('controls.confirmTitle')}</ModalTitle>
          </ModalHeader>
          <ModalBody>
            <p className="m-0 mb-4 text-sm">{t('controls.confirmBody')}</p>
            <div className="flex items-start gap-3">
              <input
                id={gracefulId}
                type="checkbox"
                checked={graceful}
                onChange={(e) => setGraceful(e.target.checked)}
                className="mt-1 size-5 shrink-0 accent-[var(--primary)]"
                data-testid="stream-graceful"
              />
              <label
                htmlFor={gracefulId}
                className="flex flex-col gap-0.5 text-sm"
              >
                <span className="font-semibold">
                  {t('controls.gracefulLabel')}
                </span>
                <span className="text-xs text-[var(--neutral)]">
                  {t('controls.gracefulHint')}
                </span>
              </label>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button
              variant="secondary"
              onClick={() => setConfirmOpen(false)}
              data-testid="stream-stop-cancel"
            >
              {t('controls.cancel')}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmOpen(false);
                onCommand('stop', graceful);
              }}
              data-testid="stream-stop-confirm"
            >
              {t('controls.confirmStop')}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </GlassCard>
  );
}
