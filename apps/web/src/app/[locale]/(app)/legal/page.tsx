export const revalidate = 300;
export const dynamic = 'force-static';

import type { Metadata } from 'next';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import { buildPageMetadata } from '@/shared/seo/buildPageMetadata';
import { PageBreadcrumb } from '@/shared/seo/PageBreadcrumb';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { getTranslations } from '@/shared/i18n/server';
import { buildRoutes } from '@/shared/config/routes';
import { appConfig } from '@/shared/config/app-config';
import { LEGAL_DOCUMENTS, formatLegalDate } from '@/shared/legal/documents';
import {
  LegalHubView,
  type LegalHubEntry,
} from '@/widgets/legal-document/LegalHubView';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildPageMetadata({ locale, page: 'legal' }) : {};
}

export default async function LegalHubPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const messages = await getTranslations(locale);
  const r = buildRoutes(locale);
  const versioned = (
    key: 'terms' | 'privacy' | 'refunds' | 'legalNotice' | 'accessibility',
  ): LegalHubEntry => ({
    key,
    href: r[key],
    updated: formatLegalDate(LEGAL_DOCUMENTS[key].updated, locale),
    version: LEGAL_DOCUMENTS[key].version,
  });
  const entries: LegalHubEntry[] = [
    versioned('terms'),
    versioned('privacy'),
    { key: 'cookies', href: r.cookies },
    versioned('refunds'),
    versioned('legalNotice'),
    versioned('accessibility'),
    { key: 'licenses', href: r.licenses },
    { key: 'accountDelete', href: `${r.home}/account/delete` },
    { key: 'dsaContact', href: r.dsaContact },
    { key: 'reportContent', href: r.reportContent },
  ];

  return (
    <>
      <PageBreadcrumb locale={locale} page="legal" />
      <PageLayout>
        <LegalHubView
          entries={entries}
          t={messages.legal?.hub}
          appName={appConfig.appName}
          badge={messages.legal?.docsUi?.badge}
        />
      </PageLayout>
    </>
  );
}
