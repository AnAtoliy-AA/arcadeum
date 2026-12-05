export const revalidate = 86400;
export const dynamic = 'force-static';

import { existsSync } from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import { buildPageMetadata } from '@/shared/seo/buildPageMetadata';
import { PageBreadcrumb } from '@/shared/seo/PageBreadcrumb';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { getTranslations } from '@/shared/i18n/server';
import packages from '@/shared/legal/generated/third-party-licenses.json';
import {
  LicensesView,
  type ThirdPartyPackage,
} from '@/widgets/legal-document/LicensesView';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? buildPageMetadata({ locale, page: 'licenses' })
    : {};
}

export default async function LicensesPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const messages = await getTranslations(locale);
  const hasFullText = existsSync(
    path.join(process.cwd(), 'public', 'third-party-notices.txt'),
  );

  return (
    <>
      <PageBreadcrumb locale={locale} page="licenses" />
      <PageLayout>
        <LicensesView
          packages={packages as ThirdPartyPackage[]}
          t={messages.legal?.licensesPage}
          locale={locale}
          hasFullText={hasFullText}
        />
      </PageLayout>
    </>
  );
}
