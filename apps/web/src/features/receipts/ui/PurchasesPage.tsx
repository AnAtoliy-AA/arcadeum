'use client';

import { useCallback, useState } from 'react';
import { Button } from '@arcadeum/ui/components/Button/Button';
import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { EmptyState } from '@arcadeum/ui/components/EmptyState/EmptyState';
import { ErrorState } from '@arcadeum/ui/components/ErrorState/ErrorState';
import { LoadingState } from '@arcadeum/ui/components/LoadingState/LoadingState';
import { formatMessage, useLanguage } from '@/shared/i18n';
import { useRoutes } from '@/shared/config/useRoutes';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { useAuthedResource } from '@/features/privacy/model/useAuthedResource';
import { receiptsApi, RECEIPTS_PAGE_SIZE } from '../api/receiptsApi';
import { receiptsCopy } from '../lib/copy';
import { PurchaseRow } from './PurchaseRow';

/**
 * "Purchases and receipts" account page: the signed-in user's own purchases,
 * newest first, ten per page. Handles signed-out, loading, error and empty.
 */
export function PurchasesPage() {
  const { messages } = useLanguage();
  const copy = receiptsCopy(messages).list;
  const { snapshot } = useSessionTokens();
  const token = snapshot.accessToken;
  const [page, setPage] = useState(1);

  if (!token) {
    return (
      <p
        className="text-[16px] text-[var(--color)] opacity-75"
        data-testid="receipts-signed-out"
      >
        {copy.signedOut}
      </p>
    );
  }
  // Remounting per page gives every page its own loading state.
  return (
    <PurchasesBody key={page} token={token} page={page} onPage={setPage} />
  );
}

function PurchasesBody({
  token,
  page,
  onPage,
}: {
  token: string;
  page: number;
  onPage: (page: number) => void;
}) {
  const { locale, messages } = useLanguage();
  const all = receiptsCopy(messages);
  const copy = all.list;
  const routes = useRoutes();
  const fetchPage = useCallback(
    (t: string) => receiptsApi.history(page, t),
    [page],
  );
  const { loadState, data, reload } = useAuthedResource(token, fetchPage);

  if (loadState === 'error') {
    return (
      <ErrorState
        message={copy.error}
        onRetry={reload}
        retryLabel={copy.retry}
        data-testid="receipts-error"
      />
    );
  }
  if (loadState !== 'ready' || !data) {
    return <LoadingState message={copy.loading} />;
  }
  if (data.total === 0) {
    return (
      <div data-testid="receipts-empty">
        <EmptyState
          icon="🧾"
          message={`${copy.emptyTitle}. ${copy.empty}`}
          action={
            <LinkButton href={routes.shop} variant="secondary" size="sm">
              {copy.emptyAction}
            </LinkButton>
          }
        />
      </div>
    );
  }

  const pages = Math.max(1, Math.ceil(data.total / RECEIPTS_PAGE_SIZE));
  return (
    <div className="flex flex-col gap-4">
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {data.items.map((receipt) => (
          <PurchaseRow
            key={receipt.receiptNumber}
            receipt={receipt}
            locale={locale}
            copy={all}
            href={routes.receiptDetail(receipt.receiptNumber)}
          />
        ))}
      </ul>
      <nav
        aria-label={copy.pagination.label}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          data-testid="receipts-prev"
        >
          {copy.pagination.previous}
        </Button>
        <span className="text-[14px] text-[var(--color)] opacity-75">
          {formatMessage(copy.pagination.pageOf, { page, pages })}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          data-testid="receipts-next"
        >
          {copy.pagination.next}
        </Button>
      </nav>
      <p className="text-[13px] text-[var(--color)] opacity-65">
        {copy.privacyNote}
      </p>
    </div>
  );
}
