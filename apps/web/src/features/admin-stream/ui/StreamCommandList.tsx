'use client';

import { Badge, GlassCard, Spinner, Typography } from '@arcadeum/ui';
import type { BadgeVariant } from '@arcadeum/ui';
import type {
  StreamCommandState,
  StreamCommandView,
} from '../server/stream.types';
import type { StreamT } from './useStreamT';

const STATE_VARIANT: Record<StreamCommandState, BadgeVariant> = {
  pending: 'warning',
  picked_up: 'info',
  done: 'success',
  failed: 'error',
  expired: 'neutral',
};

const time = (iso: string): string => new Date(iso).toLocaleTimeString();

/** The line under a command: when it was queued and when it expires/ended. */
function detail(c: StreamCommandView, t: StreamT): string {
  const queued = t('commands.queuedAt', { time: time(c.createdAt) });
  switch (c.status) {
    case 'pending':
      return `${queued} | ${t('commands.expiresAt', { time: time(c.expiresAt) })}`;
    case 'expired':
      return `${queued} | ${t('commands.expiredAt', { time: time(c.expiresAt) })}`;
    case 'picked_up':
      return `${queued} | ${t('commands.pickedUpAt', {
        time: time(c.pickedUpAt ?? c.createdAt),
      })}`;
    default:
      return `${queued} | ${t('commands.finishedAt', {
        time: time(c.ackedAt ?? c.createdAt),
      })}`;
  }
}

interface Props {
  items: StreamCommandView[] | null;
  loading: boolean;
  failed: boolean;
  t: StreamT;
}

/** Recent commands with their state. Loading, error and empty are explicit. */
export function StreamCommandList({ items, loading, failed, t }: Props) {
  return (
    <GlassCard
      className="flex flex-col gap-3 p-4"
      data-testid="stream-commands"
    >
      <Typography variant="heading" level={3} uiSize="md">
        {t('commands.title')}
      </Typography>
      {loading && !items ? (
        <div
          className="flex items-center gap-2 text-sm"
          role="status"
          data-testid="stream-commands-loading"
        >
          <Spinner size="sm" /> {t('commands.loading')}
        </div>
      ) : failed && !items ? (
        <p
          role="alert"
          className="m-0 text-sm text-[var(--errorFg)]"
          data-testid="stream-commands-error"
        >
          {t('commands.loadError')}
        </p>
      ) : !items || items.length === 0 ? (
        <p
          className="m-0 text-sm text-[var(--neutral)]"
          data-testid="stream-commands-empty"
        >
          {t('commands.empty')}
        </p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {items.map((c) => (
            <li
              key={c.id}
              data-testid="stream-command-item"
              data-state={c.status}
              className="flex flex-col gap-1 border-t border-[var(--borderColor)] pt-3 first:border-0 first:pt-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--colorText)]">
                  {t(`commands.type.${c.type}`)}
                  {c.graceful ? ` ${t('commands.graceful')}` : ''}
                </span>
                <Badge variant={STATE_VARIANT[c.status]} size="sm" dot>
                  {t(`commands.state.${c.status}`)}
                </Badge>
              </div>
              <span className="text-xs text-[var(--neutral)]">
                {detail(c, t)}
              </span>
              {c.message ? (
                <span className="break-words text-xs text-[var(--neutral)]">
                  {c.message}
                </span>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </GlassCard>
  );
}
