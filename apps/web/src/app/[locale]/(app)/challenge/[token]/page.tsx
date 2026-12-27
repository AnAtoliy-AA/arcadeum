import type { Metadata } from 'next';
import { challengesApi } from '@/features/challenges/api';
import { ChallengeLanding } from '@/features/challenges/ui/ChallengeLanding';
import { appConfig, SSR_TIMEOUT } from '@/shared/config/app-config';
import { isLocale } from '@/shared/i18n';
import { getTranslations } from '@/shared/i18n/server';
import { handleSsrFetchError } from '@/shared/lib/ssr';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ locale: string; token: string }>;
}

/** Links are personal and short lived: never index them. */
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const messages = await getTranslations(isLocale(locale) ? locale : 'en');
  return {
    title: `${messages.referrals?.challenge?.eyebrow ?? 'Challenge'} | ${appConfig.appName}`,
    robots: { index: false, follow: false },
  };
}

export default async function ChallengePage({ params }: PageProps) {
  const { locale: rawLocale, token } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : 'en';

  let preview = null;
  try {
    preview = await challengesApi.getPreview(token, { timeout: SSR_TIMEOUT });
  } catch (error) {
    handleSsrFetchError(`challenge ${token}`, error);
  }

  const messages = await getTranslations(locale);
  const games = messages.games as
    Record<string, { name?: string } | undefined> | undefined;
  const gameName =
    (preview && games?.[preview.gameId]?.name) ?? preview?.gameId ?? '';

  return (
    <ChallengeLanding token={token} gameName={gameName} preview={preview} />
  );
}
