import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { requireAdmin } from '@/entities/session/api/requireAdmin';
import { buildPageMetadata } from '@/shared/seo/buildPageMetadata';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { RouteMessages } from '@/shared/i18n/RouteMessages';
import AdminLayoutShell from './AdminLayoutShell';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildPageMetadata({ locale, page: 'admin', noIndex: true });
}

export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await requireAdmin();
  return (
    <RouteMessages
      locale={isLocale(locale) ? locale : DEFAULT_LOCALE}
      pages={['admin*']}
    >
      <AdminLayoutShell username={user.username}>{children}</AdminLayoutShell>
    </RouteMessages>
  );
}
