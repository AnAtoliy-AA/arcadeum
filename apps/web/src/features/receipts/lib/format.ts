import type { Receipt } from '../api/receiptsApi';

function tag(locale: string): string {
  return locale === 'by' ? 'be' : locale;
}

/** `$4.99` for USD (amount in cents), `1,200 ARC` for ARC tokens. */
export function formatReceiptAmount(
  amount: number,
  currency: Receipt['currency'],
  locale: string,
): string {
  if (currency === 'USD') {
    return new Intl.NumberFormat(tag(locale), {
      style: 'currency',
      currency: 'USD',
    }).format(amount / 100);
  }
  return `${new Intl.NumberFormat(tag(locale)).format(amount)} ARC`;
}

export function formatUsdCents(cents: number, locale: string): string {
  return formatReceiptAmount(cents, 'USD', locale);
}

export function formatReceiptDate(
  iso: string | null,
  locale: string,
  withTime = false,
): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(tag(locale), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}

/** Short item summary for the list: first line plus "and N more". */
export function itemSummary(
  lines: Receipt['lines'],
  moreLabel: (count: number) => string,
): string {
  if (lines.length === 0) return '';
  const first = lines[0];
  const base =
    first.quantity > 1
      ? `${first.description} x ${first.quantity}`
      : first.description;
  return lines.length > 1 ? `${base}, ${moreLabel(lines.length - 1)}` : base;
}

/** Contact form link with the receipt number prefilled. */
export function contactLinkForReceipt(
  contactPath: string,
  receiptNumber: string,
  copy: { subject: string; message: string },
): string {
  const fill = (text: string) => text.replace('{{number}}', receiptNumber);
  const params = new URLSearchParams({
    subject: fill(copy.subject),
    message: fill(copy.message),
  });
  return `${contactPath}?${params.toString()}`;
}
