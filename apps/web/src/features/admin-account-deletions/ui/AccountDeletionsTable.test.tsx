import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { en } from '@/shared/i18n/messages/privacy/en';
import type { AdminAccountDeletion } from '../api';
import { AccountDeletionsTable } from './AccountDeletionsTable';

const copy = en.admin;

const row = (over: Partial<AdminAccountDeletion>): AdminAccountDeletion => ({
  id: 'r1',
  userId: 'u1',
  username: 'alice',
  status: 'pending',
  source: 'user',
  requestedAt: '2026-11-01T10:00:00.000Z',
  scheduledFor: '2026-11-15T10:00:00.000Z',
  completedAt: null,
  cancelledAt: null,
  lastError: null,
  summary: null,
  ...over,
});

describe('AccountDeletionsTable', () => {
  it('shows an empty state', () => {
    render(
      <AccountDeletionsTable
        items={[]}
        copy={copy}
        locale="en"
        onProcess={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByTestId('admin-deletions-empty')).toHaveTextContent(
      copy.empty,
    );
  });

  it('offers process and cancel only for open requests', () => {
    const onProcess = vi.fn();
    const onCancel = vi.fn();
    render(
      <AccountDeletionsTable
        items={[
          row({ id: 'p' }),
          row({ id: 'f', status: 'failed', lastError: 'GENERATION_FAILED' }),
          row({ id: 'c', status: 'completed', source: 'retention' }),
        ]}
        copy={copy}
        locale="en"
        onProcess={onProcess}
        onCancel={onCancel}
      />,
    );
    fireEvent.click(screen.getByTestId('admin-deletion-process-p'));
    fireEvent.click(screen.getByTestId('admin-deletion-cancel-p'));
    expect(onProcess).toHaveBeenCalledWith('p');
    expect(onCancel).toHaveBeenCalledWith('p');

    // Failed: can be retried but not cancelled.
    expect(screen.getByTestId('admin-deletion-process-f')).toBeInTheDocument();
    expect(screen.queryByTestId('admin-deletion-cancel-f')).toBeNull();
    expect(screen.getByText('GENERATION_FAILED')).toBeInTheDocument();

    // Completed: read only.
    expect(screen.queryByTestId('admin-deletion-process-c')).toBeNull();
    expect(screen.getByText(copy.sources.retention)).toBeInTheDocument();
  });
});
