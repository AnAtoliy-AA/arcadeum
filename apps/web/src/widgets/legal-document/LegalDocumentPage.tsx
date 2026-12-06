import type { Metadata } from 'next';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import { buildPageMetadata } from '@/shared/seo/buildPageMetadata';
import { PageBreadcrumb } from '@/shared/seo/PageBreadcrumb';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { getTranslations } from '@/shared/i18n/server';
import { legalConfig, type LegalConfig } from '@/shared/config/legal-config';
import { legalPlaceholders } from '@/shared/legal/interpolate';
import { LEGAL_DOCUMENTS, formatLegalDate } from '@/shared/legal/documents';
import { loadLegalDoc } from '@/shared/legal/docs';
import { resolveLegalMinAge } from '@/shared/legal/min-age';
import type { LegalDocContent, RenderedLegalDocId } from '@/shared/legal/types';
import { LegalDocumentView, type LegalDocumentSlot } from './LegalDocumentView';

/** Removes sections switched off by configuration (owner decisions). */
export function applyLegalConfig(
  id: RenderedLegalDocId,
  doc: LegalDocContent,
  config: Pick<LegalConfig, 'refundUnusedDays'>,
): LegalDocContent {
  if (id === 'refunds' && config.refundUnusedDays <= 0) {
    return {
      ...doc,
      sections: doc.sections.filter((s) => s.id !== 'unusedCurrency'),
    };
  }
  return doc;
}

export async function legalDocumentMetadata(
  params: Promise<{ locale: string }>,
  page: RenderedLegalDocId,
): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildPageMetadata({ locale, page }) : {};
}

/** Server-rendered page for one legal document. */
export async function LegalDocumentPage({
  params,
  id,
  slots,
}: {
  params: Promise<{ locale: string }>;
  id: RenderedLegalDocId;
  /** Built per locale, e.g. sections owned by another feature. */
  slots?: (
    messages: Awaited<ReturnType<typeof getTranslations>>,
  ) => LegalDocumentSlot[];
}) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const [messages, doc, minAge] = await Promise.all([
    getTranslations(locale),
    loadLegalDoc(id, locale),
    resolveLegalMinAge(),
  ]);
  const meta = LEGAL_DOCUMENTS[id];

  return (
    <>
      <PageBreadcrumb locale={locale} page={id} />
      <PageLayout>
        <LegalDocumentView
          locale={locale}
          doc={applyLegalConfig(id, doc, legalConfig)}
          ui={messages.legal?.docsUi}
          values={{
            ...legalPlaceholders(legalConfig),
            minAge: String(minAge),
          }}
          updated={formatLegalDate(meta.updated, locale)}
          version={meta.version}
          testId={`${id}-page-wrapper`}
          slots={slots?.(messages)}
        />
      </PageLayout>
    </>
  );
}
