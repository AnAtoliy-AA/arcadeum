'use client';

import { Button, Notice } from '@arcadeum/ui';
import { cx } from '@arcadeum/ui/utils/cx';

interface Props {
  message: string;
  retryLabel: string;
  onRetry: () => void;
  'data-testid'?: string;
  className?: string;
}

/**
 * Compact one-line error with a Retry button, for use inside a card or
 * panel where a full-height error block would push content around.
 */
export function InlineRetryError({
  message,
  retryLabel,
  onRetry,
  'data-testid': testId,
  className,
}: Props) {
  return (
    <Notice
      tone="danger"
      role="alert"
      icon="⚠️"
      data-testid={testId}
      className={cx('text-[13px]', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>{message}</span>
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          data-testid={testId ? `${testId}-retry` : undefined}
        >
          {retryLabel}
        </Button>
      </div>
    </Notice>
  );
}
