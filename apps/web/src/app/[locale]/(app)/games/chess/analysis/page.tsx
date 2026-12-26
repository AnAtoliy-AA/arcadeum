'use client';

import { Suspense } from 'react';
import dynamicImport from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useTranslation } from '@/shared/i18n/useTranslation';

function AnalysisLoading() {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-[var(--textSecondary)]">
        {t('games.chess_v1.controls.analysisLoading')}
      </div>
    </div>
  );
}

const AnalysisBoard = dynamicImport(
  () =>
    import('@/widgets/BoardGames/ChessGame/ui/AnalysisBoard').then(
      (m) => m.AnalysisBoard,
    ),
  {
    ssr: false,
    loading: () => <AnalysisLoading />,
  },
);

/** Reads `?fen=` so an imported game (or a shared link) opens at its position. */
function AnalysisFromUrl() {
  const fen = useSearchParams()?.get('fen') ?? null;
  // Keyed so navigating to another position remounts the board with it.
  return <AnalysisBoard key={fen ?? 'start'} initialFen={fen} />;
}

export default function ChessAnalysisPage() {
  const { t } = useTranslation();
  return (
    <main className="flex flex-col items-center min-h-screen py-6">
      <div className="w-full max-w-[1100px] px-4">
        <h1 className="text-2xl font-bold text-[var(--color)] mb-2 text-center">
          {t('games.chess_v1.controls.analysisPageTitle')}
        </h1>
        <p className="text-sm text-[var(--textSecondary)] text-center mb-6">
          {t('games.chess_v1.controls.analysisPageSubtitle')}
        </p>
        <Suspense fallback={<AnalysisLoading />}>
          <AnalysisFromUrl />
        </Suspense>
      </div>
    </main>
  );
}
