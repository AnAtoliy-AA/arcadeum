import type { Metadata } from 'next';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import { PageTitle } from '@arcadeum/ui/components/PageTitle/PageTitle';
import { Container } from '@arcadeum/ui/components/Container/Container';
import { buildPageMetadata } from '@/shared/seo/buildPageMetadata';
import { getTranslations } from '@/shared/i18n/server';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { en as privacyEn } from '@/shared/i18n/messages/privacy/en';
import { AccountDeletionPanel } from '@/features/privacy/ui/AccountDeletionPanel';

/**
 * Public account deletion page. This URL is the "web deletion link" given to
 * Google Play and the App Store, so it must work for signed-out visitors.
 */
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
    pathFor: (routes) => `${routes.home}/account/delete`,
    title: copy.deletePage.title,
    description: copy.deletion.summary,
    noIndex: true,
  });
}

export default async function AccountDeleteRoute({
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
      <Container size="md" className="flex flex-col gap-6 py-6">
        <PageTitle size="xl">{copy.deletePage.title}</PageTitle>
        <AccountDeletionPanel />
      </Container>
    </PageLayout>
  );
}
