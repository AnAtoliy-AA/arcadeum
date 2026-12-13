'use client';

import { useState } from 'react';
import { Container, PageLayout, PageTitle } from '@arcadeum/ui';
import { Button } from '@arcadeum/ui/components/Button/Button';
import { Notice } from '@arcadeum/ui/components/Notice/Notice';
import { LoadingState } from '@arcadeum/ui/components/LoadingState/LoadingState';
import { ErrorState } from '@arcadeum/ui/components/ErrorState/ErrorState';
import { useLanguage } from '@/shared/i18n';
import { privacyCopy } from '@/features/privacy/lib/copy';
import {
  ADMIN_DELETION_STATUSES,
  type AdminDeletionStatus,
} from '@/features/admin-account-deletions/api';
import {
  useAccountDeletionAction,
  useAccountDeletions,
} from '@/features/admin-account-deletions/hooks';
import { AccountDeletionsTable } from '@/features/admin-account-deletions/ui/AccountDeletionsTable';

export default function AccountDeletionsClient() {
  const { locale, messages } = useLanguage();
  const copy = privacyCopy(messages).admin;
  const [status, setStatus] = useState<AdminDeletionStatus | null>('pending');
  const [pendingId, setPendingId] = useState<string | undefined>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data, isLoading, error, refetch } = useAccountDeletions(status);
  const processAction = useAccountDeletionAction('process');
  const cancelAction = useAccountDeletionAction('cancel');

  const run = async (kind: 'process' | 'cancel', id: string) => {
    const confirmText =
      kind === 'process' ? copy.confirmProcess : copy.confirmCancel;
    if (!window.confirm(confirmText)) return;
    setPendingId(id);
    setErrorMsg(null);
    try {
      await (kind === 'process' ? processAction : cancelAction).mutateAsync({
        id,
      });
    } catch {
      setErrorMsg(copy.actionError);
    } finally {
      setPendingId(undefined);
    }
  };

  const filters: Array<AdminDeletionStatus | null> = [
    null,
    ...ADMIN_DELETION_STATUSES,
  ];

  let body: React.ReactNode;
  if (error) {
    body = (
      <ErrorState
        message={copy.loadError}
        onRetry={() => void refetch()}
        retryLabel={copy.retry}
      />
    );
  } else if (isLoading && !data) {
    body = <LoadingState message={copy.loading} />;
  } else {
    body = (
      <AccountDeletionsTable
        items={data?.items ?? []}
        copy={copy}
        locale={locale}
        pendingId={pendingId}
        onProcess={(id) => void run('process', id)}
        onCancel={(id) => void run('cancel', id)}
      />
    );
  }

  return (
    <PageLayout>
      <Container size="lg">
        <div className="flex flex-col items-stretch gap-4">
          <PageTitle size="lg">{copy.title}</PageTitle>
          <p className="text-[15px] text-[var(--color)] opacity-75">
            {copy.description}
          </p>
          <div
            role="group"
            aria-label={copy.filterLabel}
            className="flex flex-row flex-wrap gap-2"
          >
            {filters.map((value) => (
              <Button
                key={value ?? 'all'}
                size="sm"
                variant={status === value ? 'primary' : 'secondary'}
                aria-pressed={status === value ? 'true' : 'false'}
                onClick={() => setStatus(value)}
                data-testid={`admin-deletions-filter-${value ?? 'all'}`}
              >
                {value ? copy.statuses[value] : copy.all}
              </Button>
            ))}
          </div>
          {errorMsg && (
            <Notice tone="danger" role="alert">
              {errorMsg}
            </Notice>
          )}
          {body}
        </div>
      </Container>
    </PageLayout>
  );
}
