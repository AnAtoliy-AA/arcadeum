import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import { PageTitle } from '@arcadeum/ui/components/PageTitle/PageTitle';
import { Container } from '@arcadeum/ui/components/Container/Container';
import { buildPageMetadata } from '@/shared/seo/buildPageMetadata';
import { getTranslations } from '@/shared/i18n/server';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { en as privacyEn } from '@/shared/i18n/messages/privacy/en';
import { UnsubscribePanel } from '@/features/privacy/ui/UnsubscribePanel';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = await getTranslations(locale);
  const copy = messages.privacy ?? privacyEn;
  return buildPageMetadata({
    locale,
    page: 'settings',
    pathFor: (routes) => `${routes.home}/unsubscribe`,
    title: copy.unsubscribe.title,
    description: copy.marketing.summary,
    noIndex: true,
  });
}

/** Landing page for the unsubscribe link in marketing emails. */
export default async function UnsubscribeRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const messages = await getTranslations(locale);
  const copy = messages.privacy ?? privacyEn;

  return (
    <PageLayout>
      <Container size="sm" className="flex flex-col gap-6 py-6">
        <PageTitle size="xl">{copy.unsubscribe.title}</PageTitle>
        <Suspense fallback={null}>
          <UnsubscribePanel />
        </Suspense>
      </Container>
    </PageLayout>
  );
}
