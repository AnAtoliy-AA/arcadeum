'use client';

import { Button } from '@arcadeum/ui/components/Button/Button';
import type { PrivacyMessages } from '@/shared/i18n/messages/privacy';
import type { AdminAccountDeletion } from '../api';

export interface AccountDeletionsTableProps {
  items: AdminAccountDeletion[];
  copy: PrivacyMessages['admin'];
  locale: string;
  pendingId?: string;
  onProcess: (id: string) => void;
  onCancel: (id: string) => void;
}

function formatDateTime(iso: string | null, locale: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(locale === 'by' ? 'be' : locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/** Admin list of account deletion requests with process / cancel actions. */
export function AccountDeletionsTable({
  items,
  copy,
  locale,
  pendingId,
  onProcess,
  onCancel,
}: AccountDeletionsTableProps) {
  if (items.length === 0) {
    return (
      <p
        className="text-[15px] text-[var(--color)] opacity-75"
        data-testid="admin-deletions-empty"
      >
        {copy.empty}
      </p>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table
        className="w-full min-w-[720px] border-collapse text-left text-[14px]"
        data-testid="admin-deletions-table"
      >
        <thead>
          <tr className="border-b border-[var(--borderColor)]">
            {[
              copy.columns.user,
              copy.columns.status,
              copy.columns.source,
              copy.columns.requested,
              copy.columns.scheduled,
              copy.columns.completed,
              copy.columns.actions,
            ].map((label) => (
              <th key={label} scope="col" className="px-3 py-2 font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((row) => {
            const open =
              row.status !== 'completed' && row.status !== 'cancelled';
            const busy = pendingId === row.id;
            return (
              <tr
                key={row.id}
                className="border-b border-[var(--borderColor)] align-top"
                data-testid={`admin-deletion-row-${row.id}`}
              >
                <td className="px-3 py-2">
                  <div>{row.username ?? copy.unknownUser}</div>
                  <div className="text-[12px] opacity-60">{row.userId}</div>
                </td>
                <td className="px-3 py-2">
                  {copy.statuses[row.status]}
                  {row.lastError && (
                    <div className="text-[12px] text-[var(--errorFg)]">
                      {row.lastError}
                    </div>
                  )}
                </td>
                <td className="px-3 py-2">{copy.sources[row.source]}</td>
                <td className="px-3 py-2">
                  {formatDateTime(row.requestedAt, locale)}
                </td>
                <td className="px-3 py-2">
                  {formatDateTime(row.scheduledFor, locale)}
                </td>
                <td className="px-3 py-2">
                  {formatDateTime(row.completedAt ?? row.cancelledAt, locale)}
                </td>
                <td className="px-3 py-2">
                  {open && (
                    <div className="flex flex-row flex-wrap gap-2">
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={busy}
                        onClick={() => onProcess(row.id)}
                        data-testid={`admin-deletion-process-${row.id}`}
                      >
                        {copy.process}
                      </Button>
                      {row.status === 'pending' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={busy}
                          onClick={() => onCancel(row.id)}
                          data-testid={`admin-deletion-cancel-${row.id}`}
                        >
                          {copy.cancel}
                        </Button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
