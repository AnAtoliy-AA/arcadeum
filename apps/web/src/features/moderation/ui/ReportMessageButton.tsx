'use client';

import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { useModerationStore } from '../store/moderationStore';
import type { ReportTarget } from '../types';
import { useModT } from './useModT';

interface ReportMessageButtonProps {
  target: ReportTarget;
  className?: string;
}

/**
 * Small flag button shown on other people's chat messages. Hidden for
 * guests (reporting needs an account) and for your own messages.
 */
export function ReportMessageButton({
  target,
  className,
}: ReportMessageButtonProps) {
  const t = useModT();
  const { snapshot } = useSessionTokens();
  const openReport = useModerationStore((s) => s.openReport);
  if (!snapshot.accessToken) return null;
  if (target.blockUserId && target.blockUserId === snapshot.userId) return null;

  return (
    <button
      type="button"
      onClick={() => openReport(target)}
      aria-label={t('chat.reportMessage')}
      title={t('chat.reportMessage')}
      data-testid="report-message-button"
      className={[
        'inline-flex size-7 items-center justify-center rounded-md border-0 bg-transparent p-0 text-[var(--neutral)] opacity-60 transition-opacity duration-150 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary)] group-hover:opacity-100 cursor-pointer',
        className ?? '',
      ].join(' ')}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 22V4" />
        <path d="M4 4h13l-2 4 2 4H4" />
      </svg>
    </button>
  );
}
