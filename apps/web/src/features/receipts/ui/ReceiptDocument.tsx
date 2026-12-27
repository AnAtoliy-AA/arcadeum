import type { ReceiptsMessages } from '@/shared/i18n/messages/receipts';
import { formatMessage } from '@/shared/i18n';
import type { Receipt } from '../api/receiptsApi';
import {
  formatReceiptAmount,
  formatReceiptDate,
  formatUsdCents,
} from '../lib/format';

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
      <dt className="text-[13px] text-[var(--textSecondary)] sm:w-48 sm:shrink-0">
        {label}
      </dt>
      <dd className="m-0 min-w-0 break-words text-[15px] text-[var(--color)]">
        {children}
      </dd>
    </div>
  );
}

function Block({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2 border-t border-[var(--glassBorder)] pt-4">
      <h3 className="m-0 text-[15px] font-semibold text-[var(--color)]">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Text({ children }: { children: React.ReactNode }) {
  return <p className="m-0 text-[15px] text-[var(--color)]">{children}</p>;
}

/**
 * The receipt itself (on screen and when printed or saved as PDF). Shows only
 * what the buyer needs: no internal ids, no provider secrets. Seller values
 * come from the legal config and may be visible placeholders until it is set.
 */
export function ReceiptDocument({
  receipt,
  locale,
  all,
}: {
  receipt: Receipt;
  locale: string;
  all: ReceiptsMessages;
}) {
  const copy = all.detail;
  const seller = receipt.seller;
  const devnet = receipt.explorerUrl?.includes('cluster=devnet') ?? false;
  const waiver = receipt.withdrawalWaiverAcceptedAt
    ? formatMessage(copy.waiverAccepted, {
        date: formatReceiptDate(
          receipt.withdrawalWaiverAcceptedAt,
          locale,
          true,
        ),
      })
    : copy.waiverMissing;
  const terms = receipt.termsAcceptedVersion
    ? formatMessage(
        receipt.termsAcceptedAt ? copy.termsAccepted : copy.termsAcceptedNoDate,
        {
          version: receipt.termsAcceptedVersion,
          date: formatReceiptDate(receipt.termsAcceptedAt, locale),
        },
      )
    : copy.termsMissing;

  return (
    <article
      id="receipt-printable"
      data-testid="receipt-document"
      className="flex flex-col gap-4 rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-5 sm:p-6"
    >
      <header className="flex flex-col gap-1">
        <h2 className="m-0 text-[22px] font-bold text-[var(--color)]">
          {copy.title} {receipt.receiptNumber}
        </h2>
        <p className="m-0 text-[14px] text-[var(--textSecondary)]">
          {copy.copyright}
        </p>
      </header>

      <dl className="m-0 flex flex-col gap-2">
        <Row label={copy.number}>
          <span className="font-mono">{receipt.receiptNumber}</span>
        </Row>
        <Row label={copy.issuedOn}>
          {formatReceiptDate(receipt.issuedAt, locale, true)}
        </Row>
        <Row label={copy.status}>{all.status[receipt.status]}</Row>
        <Row label={copy.paidWith}>{all.method[receipt.paymentMethod]}</Row>
        {receipt.transactionSignature && receipt.explorerUrl && (
          <Row label={copy.transaction}>
            <span className="break-all font-mono text-[13px]">
              {receipt.transactionSignature}
            </span>
            <br />
            <a
              href={receipt.explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--primaryFg)] underline"
              data-testid="receipt-explorer-link"
            >
              {copy.viewOnExplorer}
            </a>
            {devnet && (
              <span className="ml-2 text-[13px] text-[var(--textSecondary)]">
                ({copy.explorerDevnet})
              </span>
            )}
          </Row>
        )}
      </dl>

      <Block title={copy.items}>
        <table className="w-full border-collapse text-[15px] text-[var(--color)]">
          <thead>
            <tr className="text-left text-[13px] text-[var(--textSecondary)]">
              <th className="py-1 font-medium">{copy.items}</th>
              <th className="py-1 text-right font-medium">{copy.quantity}</th>
            </tr>
          </thead>
          <tbody>
            {receipt.lines.map((line, i) => (
              <tr key={`${line.description}-${i}`}>
                <td className="py-1 pr-3">{line.description}</td>
                <td className="py-1 text-right">{line.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="m-0 text-[18px] font-bold text-[var(--color)]">
          {copy.total}:{' '}
          {formatReceiptAmount(receipt.amount, receipt.currency, locale)}
        </p>
        {receipt.currency === 'ARC' && receipt.amountUsdCents !== null && (
          <p className="m-0 text-[13px] text-[var(--textSecondary)]">
            {formatMessage(copy.usdEquivalent, {
              amount: formatUsdCents(receipt.amountUsdCents, locale),
            })}
          </p>
        )}
        <p className="m-0 text-[14px] text-[var(--textSecondary)]">
          {receipt.taxIncluded ? copy.taxIncluded : copy.taxExcluded}
        </p>
      </Block>

      <Block title={copy.seller}>
        <dl className="m-0 flex flex-col gap-1.5">
          <Row label={copy.sellerName}>{seller.name}</Row>
          <Row label={copy.sellerAddress}>{seller.address}</Row>
          <Row label={copy.sellerRegistration}>{seller.registrationNumber}</Row>
          <Row label={copy.sellerTaxId}>{seller.taxId}</Row>
          <Row label={copy.sellerContact}>{seller.contactEmail}</Row>
        </dl>
      </Block>

      <Block title={copy.virtualNoticeTitle}>
        <Text>{copy.virtualNotice}</Text>
      </Block>
      <Block title={copy.waiverTitle}>
        <Text>{waiver}</Text>
      </Block>
      <Block title={copy.termsTitle}>
        <Text>{terms}</Text>
      </Block>
    </article>
  );
}
