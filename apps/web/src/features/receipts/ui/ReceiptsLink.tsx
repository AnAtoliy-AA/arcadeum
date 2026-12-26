'use client';

import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { useLanguage } from '@/shared/i18n';
import { buildRoutes } from '@/shared/config/routes';
import { receiptsCopy } from '../lib/copy';

/** Small "Purchases and receipts" entry point for the shop and wallet pages. */
export function ReceiptsLink() {
  const { locale, messages } = useLanguage();
  const copy = receiptsCopy(messages).links;
  return (
    <div
      className="mx-auto flex w-full max-w-[900px] flex-wrap items-center justify-between gap-3 px-4 pb-8"
      data-testid="receipts-link"
    >
      <span className="text-[14px] text-[var(--color)] opacity-75">
        {copy.purchasesHint}
      </span>
      <LinkButton
        href={buildRoutes(locale).receipts}
        variant="secondary"
        size="sm"
        data-testid="receipts-link-button"
      >
        {copy.purchases}
      </LinkButton>
    </div>
  );
}
