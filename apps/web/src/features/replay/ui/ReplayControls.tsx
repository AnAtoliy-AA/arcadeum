'use client';

import { useCallback, useRef, type ReactNode } from 'react';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from '@arcadeum/ui';
import { cx } from '@arcadeum/ui/utils/cx';
import { useReplayStore } from '../store/replayStore';
import type { PlaybackSpeed } from '../lib/types';
import { PLAYBACK_SPEEDS } from '../lib/types';
import type { TranslationKey } from '@/shared/i18n/useTranslation';

interface ReplayControlsProps {
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

export function ReplayControls({ t }: ReplayControlsProps) {
  const totalSteps = useReplayStore((s) => s.totalSteps);
  const currentStep = useReplayStore((s) => s.currentStep);
  const isPlaying = useReplayStore((s) => s.isPlaying);
  const playbackSpeed = useReplayStore((s) => s.playbackSpeed);
  const togglePlay = useReplayStore((s) => s.togglePlay);
  const stepForward = useReplayStore((s) => s.stepForward);
  const stepBackward = useReplayStore((s) => s.stepBackward);
  const goToStep = useReplayStore((s) => s.goToStep);
  const setSpeed = useReplayStore((s) => s.setSpeed);

  const progressRef = useRef<HTMLDivElement>(null);

  const handleProgressClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!progressRef.current || totalSteps === 0) return;
      const rect = progressRef.current.getBoundingClientRect();
      const ratio = Math.max(
        0,
        Math.min(1, (e.clientX - rect.left) / rect.width),
      );
      goToStep(Math.round(ratio * totalSteps));
    },
    [goToStep, totalSteps],
  );

  const progressPercent = totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0;
  const atStart = currentStep === 0;
  const atEnd = currentStep >= totalSteps;

  return (
    <div className="flex flex-col gap-3" data-testid="replay-controls">
      <div
        ref={progressRef}
        role="progressbar"
        aria-valuenow={currentStep}
        aria-valuemin={0}
        aria-valuemax={totalSteps}
        aria-label={t('games.replay.controls.progress')}
        className="group relative flex h-5 w-full cursor-pointer items-center"
        onClick={handleProgressClick}
      >
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[var(--glassBorder)]">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-[var(--primary)] transition-[width] duration-200 motion-reduce:transition-none"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex items-center gap-1 sm:gap-1.5">
          <ControlButton
            onClick={() => goToStep(0)}
            disabled={atStart}
            label={t('games.replay.controls.first')}
          >
            <SkipBackIcon size={16} />
          </ControlButton>
          <ControlButton
            onClick={stepBackward}
            disabled={atStart}
            label={t('games.replay.controls.prev')}
          >
            <ArrowLeftIcon size={16} />
          </ControlButton>
          <ControlButton
            onClick={togglePlay}
            disabled={totalSteps === 0}
            label={
              isPlaying
                ? t('games.replay.controls.pause')
                : t('games.replay.controls.play')
            }
            primary
          >
            {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
          </ControlButton>
          <ControlButton
            onClick={stepForward}
            disabled={atEnd}
            label={t('games.replay.controls.next')}
          >
            <ArrowRightIcon size={16} />
          </ControlButton>
          <ControlButton
            onClick={() => goToStep(totalSteps)}
            disabled={atEnd}
            label={t('games.replay.controls.last')}
          >
            <SkipForwardIcon size={16} />
          </ControlButton>
        </div>

        <span
          data-testid="replay-step-counter"
          className="order-last w-full text-center text-[13px] font-medium tabular-nums text-[var(--textSecondary)] sm:order-none sm:w-auto"
        >
          {t('games.replay.controls.stepCounter', {
            current: currentStep,
            total: totalSteps,
          })}
        </span>

        <div className="flex items-center gap-1" role="group">
          {PLAYBACK_SPEEDS.map((speed) => (
            <SpeedButton
              key={speed}
              speed={speed}
              active={playbackSpeed === speed}
              onClick={() => setSpeed(speed)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface ControlButtonProps {
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
  label: string;
  children: ReactNode;
}

function ControlButton({
  onClick,
  disabled,
  primary,
  label,
  children,
}: ControlButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cx(
        'flex items-center justify-center rounded-xl transition-colors duration-150 motion-reduce:transition-none',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
        'disabled:cursor-not-allowed disabled:opacity-35',
        primary
          ? 'h-10 w-10 bg-[var(--primary)] text-[var(--primaryText,#ffffff)] hover:brightness-110 sm:h-11 sm:w-11'
          : 'h-9 w-9 bg-[var(--backgroundHover)] text-[var(--color)] hover:bg-[var(--glassBgHover)] sm:h-10 sm:w-10',
      )}
    >
      {children}
    </button>
  );
}

interface SpeedButtonProps {
  speed: PlaybackSpeed;
  active: boolean;
  onClick: () => void;
}

function SpeedButton({ speed, active, onClick }: SpeedButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        'h-9 min-w-9 rounded-lg px-1.5 text-[12px] sm:min-w-10 sm:px-2 font-semibold transition-colors duration-150 motion-reduce:transition-none',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
        active
          ? 'bg-[color-mix(in_srgb,var(--primary)_22%,transparent)] text-[var(--color)] ring-1 ring-inset ring-[var(--primary)]'
          : 'bg-[var(--backgroundHover)] text-[var(--textSecondary)] hover:text-[var(--color)]',
      )}
    >
      {speed}x
    </button>
  );
}
