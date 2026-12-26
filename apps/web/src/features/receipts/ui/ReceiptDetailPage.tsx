'use client';

import { useCallback } from 'react';
import { Button } from '@arcadeum/ui/components/Button/Button';
import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { EmptyState } from '@arcadeum/ui/components/EmptyState/EmptyState';
import { ErrorState } from '@arcadeum/ui/components/ErrorState/ErrorState';
import { LoadingState } from '@arcadeum/ui/components/LoadingState/LoadingState';
import { Notice } from '@arcadeum/ui/components/Notice/Notice';
import { useLanguage } from '@/shared/i18n';
import { useRoutes } from '@/shared/config/useRoutes';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { useAuthedResource } from '@/features/privacy/model/useAuthedResource';
import { receiptsApi, type Receipt } from '../api/receiptsApi';
import { receiptsCopy } from '../lib/copy';
import { contactLinkForReceipt } from '../lib/format';
import { ReceiptDocument } from './ReceiptDocument';

/** Prints only the receipt: everything else on the page is hidden. */
const PRINT_CSS = `
@media print {
  body * { visibility: hidden !important; }
  #receipt-printable, #receipt-printable * { visibility: visible !important; }
  #receipt-printable {
    position: absolute; left: 0; top: 0; width: 100%;
    background: #fff !important; color: #000 !important; border: 0 !important;
  }
  #receipt-printable * {
    color: #000 !important; background: transparent !important;
    border-color: #999 !important;
  }
}`;

type Loaded = { receipt: Receipt | null };

/** One receipt: details, print or save as PDF, and a "need help" action. */
export function ReceiptDetailPage({
  receiptNumber,
}: {
  receiptNumber: string;
}) {
  const { messages } = useLanguage();
  const copy = receiptsCopy(messages).detail;
  const { snapshot } = useSessionTokens();
  const token = snapshot.accessToken;

  if (!token) {
    return (
      <p
        className="text-[16px] text-[var(--color)] opacity-75"
        data-testid="receipt-signed-out"
      >
        {copy.signedOut}
      </p>
    );
  }
  return <DetailBody token={token} receiptNumber={receiptNumber} />;
}

function DetailBody({
  token,
  receiptNumber,
}: {
  token: string;
  receiptNumber: string;
}) {
  const { locale, messages } = useLanguage();
  const all = receiptsCopy(messages);
  const copy = all.detail;
  const routes = useRoutes();
  const fetchOne = useCallback(
    async (t: string): Promise<Loaded> => ({
      receipt: await receiptsApi.detail(receiptNumber, t),
    }),
    [receiptNumber],
  );
  const { loadState, data, reload } = useAuthedResource(token, fetchOne);

  const back = (
    <LinkButton href={routes.receipts} variant="secondary" size="sm">
      {copy.back}
    </LinkButton>
  );

  if (loadState === 'error') {
    return (
      <ErrorState
        message={copy.error}
        onRetry={reload}
        retryLabel={all.list.retry}
        data-testid="receipt-error"
      />
    );
  }
  if (loadState !== 'ready' || !data) {
    return <LoadingState message={copy.loading} />;
  }
  if (!data.receipt) {
    return (
      <div data-testid="receipt-not-found">
        <EmptyState
          icon="🧾"
          message={`${copy.notFoundTitle}. ${copy.notFound}`}
          action={back}
        />
      </div>
    );
  }

  const receipt = data.receipt;
  const contactHref = contactLinkForReceipt(
    routes.contact,
    receipt.receiptNumber,
    all.contactPrefill,
  );
  return (
    <div className="flex flex-col gap-5">
      <style>{PRINT_CSS}</style>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {back}
        <Button
          variant="primary"
          size="sm"
          onClick={() => window.print()}
          data-testid="receipt-print"
        >
          {copy.print}
        </Button>
      </div>
      <p className="m-0 text-[13px] text-[var(--textSecondary)]">
        {copy.printHint}
      </p>
      <ReceiptDocument receipt={receipt} locale={locale} all={all} />
      <Notice tone="info" data-testid="receipt-help">
        <div className="flex flex-col gap-3">
          <strong>{copy.helpTitle}</strong>
          <span>{copy.helpBody}</span>
          <div className="flex flex-wrap gap-2">
            <LinkButton
              href={contactHref}
              variant="primary"
              size="sm"
              data-testid="receipt-help-contact"
            >
              {copy.helpContact}
            </LinkButton>
            <LinkButton
              href={routes.refunds}
              variant="secondary"
              size="sm"
              data-testid="receipt-help-refunds"
            >
              {copy.helpRefunds}
            </LinkButton>
          </div>
        </div>
      </Notice>
    </div>
  );
}
