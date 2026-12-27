import type { ReactNode } from 'react';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { RouteMessages } from '@/shared/i18n/RouteMessages';

/** Ships this route's translations (pages: ['rewards', 'dailyRewards']); see shared/i18n/scope.ts. */
export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <RouteMessages
      locale={isLocale(locale) ? locale : DEFAULT_LOCALE}
      pages={['rewards', 'dailyRewards']}
    >
      {children}
    </RouteMessages>
  );
}
