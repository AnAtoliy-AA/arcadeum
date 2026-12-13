import { Suspense } from 'react';
import { isLocale } from '@/shared/i18n';
import { SSR_TIMEOUT } from '@/shared/config/app-config';
import { replayApi } from '@/features/replay/api';
import { replayMetadata } from '@/features/replay/lib/replayMetadata';
import { getTranslations } from '@/shared/i18n/server';
import ReplayClient from './ReplayClient';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; replayId: string }>;
}): Promise<Metadata> {
  const { locale, replayId } = await params;
  if (!isLocale(locale)) return {};

  const messages = await getTranslations(locale);
  try {
    const replay = await replayApi.getReplay(replayId, {
      timeout: SSR_TIMEOUT,
    });
    const meta = replayMetadata(messages, replay);
    if (meta) return meta;
  } catch {
    // Fall through to the generic title.
  }
  return { title: messages.games?.replay?.share?.title };
}

interface PageProps {
  params: Promise<{ locale: string; replayId: string }>;
}

export default async function ReplayPage({ params }: PageProps) {
  const { replayId } = await params;

  return (
    <Suspense fallback={<ReplayLoadingSkeleton />}>
      <ReplayDataFetcher replayId={replayId} />
    </Suspense>
  );
}

async function ReplayDataFetcher({ replayId }: { replayId: string }) {
  let replay = null;
  try {
    replay = await replayApi.getReplay(replayId, { timeout: SSR_TIMEOUT });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Failed to fetch replay during SSR:', error);
    }
  }

  return <ReplayClient initialReplay={replay} replayId={replayId} />;
}

function ReplayLoadingSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-[var(--backgroundHover)]" />
      <div className="h-64 w-full animate-pulse rounded-xl bg-[var(--glassBg)]" />
      <div className="h-12 w-full animate-pulse rounded-lg bg-[var(--glassBg)]" />
    </div>
  );
}
