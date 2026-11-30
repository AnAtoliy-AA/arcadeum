export const revalidate = 300;
export const dynamic = 'force-static';

import type { Metadata } from 'next';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import { buildPageMetadata } from '@/shared/seo/buildPageMetadata';
import { PageBreadcrumb } from '@/shared/seo/PageBreadcrumb';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { getTranslations } from '@/shared/i18n/server';
import { legalConfig } from '@/shared/config/legal-config';
import { legalPlaceholders } from '@/shared/legal/interpolate';
import { LEGAL_DOCUMENTS, formatLegalDate } from '@/shared/legal/documents';
import { loadTermsDoc } from '@/shared/legal/docs/terms';
import { resolveLegalMinAge } from '@/shared/legal/min-age';
import { LegalDocumentView } from '@/widgets/legal-document/LegalDocumentView';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildPageMetadata({ locale, page: 'terms' }) : {};
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const [messages, doc, minAge] = await Promise.all([
    getTranslations(locale),
    loadTermsDoc(locale),
    resolveLegalMinAge(),
  ]);
  const meta = LEGAL_DOCUMENTS.terms;

  return (
    <>
      <PageBreadcrumb locale={locale} page="terms" />
      <PageLayout>
        <LegalDocumentView
          locale={locale}
          doc={doc}
          ui={messages.legal?.docsUi}
          values={{
            ...legalPlaceholders(legalConfig),
            minAge: String(minAge),
          }}
          updated={formatLegalDate(meta.updated, locale)}
          version={meta.version}
          testId="terms-page-wrapper"
        />
      </PageLayout>
    </>
  );
}
