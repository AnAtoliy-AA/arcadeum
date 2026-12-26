import type { Metadata } from 'next';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import { PageTitle } from '@arcadeum/ui/components/PageTitle/PageTitle';
import { Container } from '@arcadeum/ui/components/Container/Container';
import { buildPageMetadata } from '@/shared/seo/buildPageMetadata';
import { getTranslations } from '@/shared/i18n/server';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { receiptsCopy } from '@/features/receipts/lib/copy';
import { PurchasesPage } from '@/features/receipts/ui/PurchasesPage';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = receiptsCopy(await getTranslations(locale)).list;
  return buildPageMetadata({
    locale,
    page: 'settings',
    pathFor: (routes) => routes.receipts,
    title: copy.title,
    description: copy.description,
    noIndex: true,
  });
}

export default async function ReceiptsRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const copy = receiptsCopy(await getTranslations(locale)).list;

  return (
    <PageLayout>
      <Container size="md" className="flex flex-col gap-6 py-6">
        <div className="flex flex-col gap-2">
          <PageTitle size="xl">{copy.title}</PageTitle>
          <p className="m-0 text-[16px] text-[var(--color)] opacity-75">
            {copy.description}
          </p>
        </div>
        <PurchasesPage />
      </Container>
    </PageLayout>
  );
}
