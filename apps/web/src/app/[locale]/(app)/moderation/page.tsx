import type { Metadata } from 'next';
import { getTranslations } from '@/shared/i18n/server';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { moderationEn } from '@/shared/i18n/messages/pages/moderation/en';
import { ModerationCenterView } from '@/features/moderation/ui/ModerationCenterView';

interface ModerationPageMessages {
  pages?: { moderation?: { center?: { title?: string; subtitle?: string } } };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const messages = (await getTranslations(locale)) as ModerationPageMessages;
  const center = messages.pages?.moderation?.center;
  return {
    title: center?.title ?? moderationEn.center.title,
    description: center?.subtitle ?? moderationEn.center.subtitle,
    // Personal account page: never index.
    robots: { index: false, follow: false },
  };
}

/** The user's reports and the moderation decisions about their account. */
export default async function ModerationCenterPage({
  searchParams,
}: {
  searchParams: Promise<{ restricted?: string }>;
}) {
  const { restricted } = await searchParams;
  return <ModerationCenterView restricted={restricted === '1'} />;
}
