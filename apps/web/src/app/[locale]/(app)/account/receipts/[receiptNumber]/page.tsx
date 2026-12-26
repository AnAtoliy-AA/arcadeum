import type { Metadata } from 'next';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import { PageTitle } from '@arcadeum/ui/components/PageTitle/PageTitle';
import { Container } from '@arcadeum/ui/components/Container/Container';
import { buildPageMetadata } from '@/shared/seo/buildPageMetadata';
import { getTranslations } from '@/shared/i18n/server';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { receiptsCopy } from '@/features/receipts/lib/copy';
import { ReceiptDetailPage } from '@/features/receipts/ui/ReceiptDetailPage';

type Params = Promise<{ locale: string; receiptNumber: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale, receiptNumber } = await params;
  if (!isLocale(locale)) return {};
  const copy = receiptsCopy(await getTranslations(locale)).detail;
  return buildPageMetadata({
    locale,
    page: 'settings',
    pathFor: (routes) =>
      routes.receiptDetail(decodeURIComponent(receiptNumber)),
    title: copy.title,
    description: copy.print,
    noIndex: true,
  });
}

export default async function ReceiptRoute({ params }: { params: Params }) {
  const { locale: rawLocale, receiptNumber } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const copy = receiptsCopy(await getTranslations(locale)).detail;

  return (
    <PageLayout>
      <Container size="md" className="flex flex-col gap-6 py-6">
        <PageTitle size="xl">{copy.title}</PageTitle>
        <ReceiptDetailPage receiptNumber={decodeURIComponent(receiptNumber)} />
      </Container>
    </PageLayout>
  );
}
