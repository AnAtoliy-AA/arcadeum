'use client';

import { useEffect } from 'react';
import { EmptyState, Spinner } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useReplayStore } from '@/features/replay/store/replayStore';
import { replayApi } from '@/features/replay/api';
import { ReplayView } from '@/features/replay/ui/ReplayView';
import type { ReplayDetail } from '@/features/replay/lib/types';

interface ReplayClientProps {
  initialReplay: ReplayDetail | null;
  replayId: string;
}

export default function ReplayClient({
  initialReplay,
  replayId,
}: ReplayClientProps) {
  const { t } = useTranslation();
  const replay = useReplayStore((s) => s.replay);
  const loadReplay = useReplayStore((s) => s.loadReplay);
  const loading = useReplayStore((s) => s.loading);
  const error = useReplayStore((s) => s.error);
  const reset = useReplayStore((s) => s.reset);

  useEffect(() => {
    if (initialReplay) {
      loadReplay(initialReplay);
      return () => reset();
    }

    let cancelled = false;
    const fetchReplay = async () => {
      try {
        const data = await replayApi.getReplay(replayId);
        if (!cancelled) loadReplay(data);
      } catch {
        if (!cancelled) {
          useReplayStore.setState({
            error: t('games.replay.error'),
            loading: false,
          });
        }
      }
    };

    useReplayStore.setState({ loading: true });
    void fetchReplay();

    return () => {
      cancelled = true;
      reset();
    };
  }, [initialReplay, replayId, loadReplay, reset, t]);

  if (loading) {
    return (
      <div
        data-testid="replay-loading"
        className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 p-4 py-16"
      >
        <Spinner />
        <p className="text-[14px] text-[var(--textSecondary)]">
          {t('games.replay.loading')}
        </p>
      </div>
    );
  }

  if (error || !replay) {
    return (
      <div
        data-testid="replay-error"
        className="mx-auto flex w-full max-w-3xl flex-col items-center p-4 py-16"
      >
        <EmptyState icon="🎬" message={error || t('games.replay.error')} />
      </div>
    );
  }

  return <ReplayView replay={replay} />;
}
