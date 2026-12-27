'use client';

import { CollapsibleSection, Notice } from '@arcadeum/ui';
import type { StreamStatusView } from '../server/stream.types';
import type { StreamT } from './useStreamT';

/** Setup guide in the repo (the stream server is configured on the VM). */
export const STREAM_SETUP_DOC_URL =
  'https://github.com/AnAtoliy-AA/arcadeum/blob/develop/apps/stream-director/README.md#setup';

const SETUP_STEPS = [
  'packages',
  'build',
  'user',
  'env',
  'music',
  'service',
  'check',
] as const;

interface Props {
  status: StreamStatusView | null;
  t: StreamT;
}

/**
 * Shown while the stream server (apps/stream-director) is not reporting.
 * Admin commands are only queued in the BE; nothing runs them until a
 * director polls, so this has to be impossible to miss.
 */
export function StreamOfflinePanel({ status, t }: Props) {
  const never = !status?.lastReportAt;
  const reason = never
    ? t('offline.neverReported')
    : t('offline.stale', {
        time: new Date(status.lastReportAt as string).toLocaleString(),
      });

  return (
    <section
      className="flex flex-col gap-3"
      aria-labelledby="stream-offline-title"
      data-testid="stream-offline-panel"
      data-never-reported={never}
    >
      <Notice
        tone="warning"
        icon="!"
        role="status"
        data-testid={never ? 'stream-never-reported' : 'stream-stale-report'}
      >
        <span className="flex flex-col gap-2">
          <strong id="stream-offline-title" className="text-base">
            {t('offline.title')}
          </strong>
          <span>{reason}</span>
          <span>{t('offline.meaning')}</span>
          <span>{t('offline.expiry')}</span>
        </span>
      </Notice>
      <CollapsibleSection
        title={t('offline.setupTitle')}
        description={t('offline.setupIntro')}
        defaultExpanded={never}
        showLabel={t('offline.show')}
        hideLabel={t('offline.hide')}
      >
        <ol
          className="m-0 flex flex-col gap-2 pl-5 text-sm"
          data-testid="stream-setup-steps"
        >
          {SETUP_STEPS.map((step) => (
            <li key={step} className="break-words">
              {t(`offline.steps.${step}`)}
            </li>
          ))}
        </ol>
        <a
          href={STREAM_SETUP_DOC_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-sm font-semibold text-[var(--primaryFg)] underline"
          data-testid="stream-setup-doc-link"
        >
          {t('offline.docLink')}
        </a>
      </CollapsibleSection>
    </section>
  );
}
