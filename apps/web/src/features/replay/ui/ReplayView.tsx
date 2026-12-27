'use client';

import Link from 'next/link';
import { EmptyState, Notice } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { ReplayDetail } from '../lib/types';
import { useReplayStore } from '../store/replayStore';
import { ReplayHeader } from './ReplayHeader';
import { ReplayPlayers } from './ReplayPlayers';
import { ReplayBoard } from './ReplayBoard';
import { ReplayControls } from './ReplayControls';
import { ReplayMoveList } from './ReplayMoveList';
import { ReplayShortcutsHint } from './ReplayShortcutsHint';
import { useReplayPlayerLabel } from './useReplayPlayerLabel';
import { useReplayShortcuts } from './useReplayShortcuts';
import { useStepText } from './useStepText';

const PANEL =
  'rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)]';

/** Full replay page: header, players, board with move caption, controls. */
export function ReplayView({ replay }: { replay: ReplayDetail }) {
  const { t } = useTranslation();
  const timeline = useReplayStore((s) => s.timeline);
  const currentStep = useReplayStore((s) => s.currentStep);
  const totalSteps = useReplayStore((s) => s.totalSteps);
  const goToStep = useReplayStore((s) => s.goToStep);
  const playerLabel = useReplayPlayerLabel(replay);
  const stepText = useStepText();
  const steppable = timeline?.mode === 'steps';
  useReplayShortcuts(steppable);

  return (
    <div
      data-testid="replay-page"
      className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:gap-6 sm:py-8"
    >
      <ReplayHeader replay={replay} t={t} />
      <ReplayPlayers replay={replay} />

      {(!timeline || timeline.mode === 'unavailable') && (
        <div data-testid="replay-unavailable" className={`${PANEL} px-4 py-10`}>
          <EmptyState
            icon="🎬"
            message={t('games.replay.viewer.unavailableTitle')}
            action={
              <div className="flex flex-col items-center gap-3">
                <p className="max-w-md text-center text-[14px] text-[var(--textSecondary)]">
                  {t('games.replay.viewer.unavailableBody')}
                </p>
                <Link
                  href="/replays"
                  className="rounded-lg px-3 py-2 text-[14px] font-semibold text-[var(--primaryFg)] hover:underline"
                >
                  {t('games.replay.viewer.browseReplays')}
                </Link>
              </div>
            }
          />
        </div>
      )}

      {timeline?.mode === 'final' && (
        <div className="flex flex-col gap-4">
          <Notice tone="info" icon="ℹ️" data-testid="replay-final-only">
            {t('games.replay.viewer.finalOnlyNotice')}
          </Notice>
          <section
            aria-label={t('games.replay.viewer.finalPosition')}
            className={`${PANEL} flex justify-center p-4 sm:p-6`}
          >
            <ReplayBoard
              replay={replay}
              snapshot={timeline.final}
              previous={null}
            />
          </section>
        </div>
      )}

      {timeline?.mode === 'steps' && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-6">
          <div className="flex min-w-0 flex-col gap-4">
            <section
              aria-label={t('games.replay.viewer.boardLabel', {
                current: currentStep,
              })}
              className={`${PANEL} flex flex-col gap-4 p-4 sm:p-6`}
            >
              <p
                data-testid="replay-move-caption"
                aria-live="polite"
                className="min-h-[1.5rem] text-center text-[15px] text-[var(--color)]"
              >
                {currentStep === 0 ? (
                  t('games.replay.viewer.startPosition')
                ) : (
                  <>
                    <span className="text-[var(--textSecondary)]">
                      {t('games.replay.viewer.moveOf', {
                        current: currentStep,
                        total: totalSteps,
                      })}
                      {': '}
                    </span>
                    <span className="font-semibold">
                      {playerLabel(
                        timeline.steps[currentStep]?.actorId ?? null,
                      )}
                    </span>{' '}
                    {stepText(
                      timeline.steps[currentStep - 1] ?? null,
                      timeline.steps[currentStep],
                    )}
                  </>
                )}
              </p>
              <div className="flex justify-center">
                <ReplayBoard
                  replay={replay}
                  snapshot={timeline.steps[currentStep]?.snapshot ?? null}
                  previous={timeline.steps[currentStep - 1]?.snapshot ?? null}
                />
              </div>
            </section>
            <div className={`${PANEL} p-3 sm:p-4`}>
              <ReplayControls t={t} />
            </div>
          </div>
          <aside className={`${PANEL} flex flex-col gap-4 p-4`}>
            <ReplayMoveList
              steps={timeline.steps}
              currentStep={currentStep}
              onSelect={goToStep}
              playerLabel={playerLabel}
              title={t('games.replay.viewer.movesTitle')}
            />
            <ReplayShortcutsHint />
          </aside>
        </div>
      )}
    </div>
  );
}
