import type { LegalDocId } from './types';

export type LegalDocMeta = {
  /**
   * Version users accept. Bump ONLY for material changes that need
   * re-acceptance (format YYYY-MM-DD). Editorial fixes change `updated`.
   */
  version: string;
  /** Date of the last edit shown as "Last updated" (YYYY-MM-DD). */
  updated: string;
};

/** Version and "last updated" date of every legal document. */
export const LEGAL_DOCUMENTS: Record<LegalDocId, LegalDocMeta> = {
  terms: { version: '2026-12-01', updated: '2026-12-01' },
  privacy: { version: '2026-12-01', updated: '2026-12-01' },
  refunds: { version: '2026-12-01', updated: '2026-12-01' },
  legalNotice: { version: '2026-12-01', updated: '2026-12-01' },
  accessibility: { version: '2026-12-01', updated: '2026-12-01' },
};

export const CURRENT_TERMS_VERSION = LEGAL_DOCUMENTS.terms.version;

/** Formats a YYYY-MM-DD date for display in the given locale. */
export function formatLegalDate(date: string, locale: string): string {
  const intlLocale = locale === 'by' ? 'be' : locale;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat(intlLocale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}
