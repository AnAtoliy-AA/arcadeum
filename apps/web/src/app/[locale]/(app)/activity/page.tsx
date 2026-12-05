import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/shared/i18n';
import { getTranslations } from '@/shared/i18n/server';
import { ActivityFeed } from '@/features/activity/ui/ActivityFeed';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const home = (await getTranslations(locale)).home;
  return {
    title: home?.activityPageTitle,
    description: home?.activityFeed?.subtitle,
  };
}

/** Full community activity feed: filters, game select and Show more. */
export default async function ActivityPage({ params }: Params) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const home = (await getTranslations(locale)).home;

  return (
    <div
      data-testid="activity-page"
      className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 px-4 py-8"
    >
      <header className="flex flex-col gap-1">
        <h1 className="m-0 text-[clamp(1.5rem,3vw,2rem)] font-extrabold tracking-tight text-[var(--color)]">
          {home?.activityPageTitle}
        </h1>
        <p className="m-0 text-[14px] text-[var(--textSecondary)]">
          {home?.activityFeed?.subtitle}
        </p>
      </header>
      <ActivityFeed />
    </div>
  );
}
