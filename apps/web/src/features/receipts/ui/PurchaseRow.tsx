import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { formatMessage } from '@/shared/i18n';
import type { ReceiptsMessages } from '@/shared/i18n/messages/receipts';
import type { Receipt } from '../api/receiptsApi';
import {
  formatReceiptAmount,
  formatReceiptDate,
  itemSummary,
} from '../lib/format';

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[var(--textSecondary)]">
        {label}
      </dt>
      <dd className="m-0 break-words text-[15px] text-[var(--color)]">
        {children}
      </dd>
    </div>
  );
}

/** One purchase in the list. Stacks on phones, five columns on wide screens. */
export function PurchaseRow({
  receipt,
  locale,
  copy,
  href,
}: {
  receipt: Receipt;
  locale: string;
  copy: ReceiptsMessages;
  href: string;
}) {
  const cols = copy.list.columns;
  const item = itemSummary(
    receipt.lines,
    (count) => formatMessage(copy.list.more, { count }) ?? '',
  );
  return (
    <li
      className="rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-4"
      data-testid="receipt-row"
    >
      <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        <Field label={cols.date}>
          {formatReceiptDate(receipt.issuedAt, locale)}
        </Field>
        <div className="col-span-2 sm:col-span-3">
          <Field label={cols.item}>{item}</Field>
        </div>
        <Field label={cols.amount}>
          <strong>
            {formatReceiptAmount(receipt.amount, receipt.currency, locale)}
          </strong>
        </Field>
        <Field label={cols.method}>{copy.method[receipt.paymentMethod]}</Field>
        <Field label={cols.status}>
          <span className="inline-block rounded-full bg-[color-mix(in_srgb,var(--success)_18%,transparent)] px-2.5 py-0.5 text-[13px] font-semibold text-[var(--successFg)]">
            {copy.status[receipt.status]}
          </span>
        </Field>
        <Field label={cols.receipt}>
          <span className="font-mono text-[13px]">{receipt.receiptNumber}</span>
        </Field>
        <div className="col-span-2 flex items-end sm:col-span-1 sm:justify-end">
          <LinkButton
            href={href}
            variant="secondary"
            size="sm"
            aria-label={formatMessage(copy.list.viewAria, {
              number: receipt.receiptNumber,
            })}
            data-testid="receipt-view"
          >
            {copy.list.view}
          </LinkButton>
        </div>
      </dl>
    </li>
  );
}
