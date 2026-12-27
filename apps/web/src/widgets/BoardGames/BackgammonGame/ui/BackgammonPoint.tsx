'use client';

import { memo } from 'react';
import { cx } from '@arcadeum/ui/utils/cx';
import { BOARD_CELL_FOCUS_CLASS } from '@/shared/lib/keyboard-navigation';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { BackgammonPoint as PointType } from '../types';

interface TargetInfo {
  die: number;
  isHit: boolean;
}

interface BackgammonPointProps {
  pointIndex: number;
  point: PointType;
  isTop: boolean;
  isSelected: boolean;
  isMovable?: boolean;
  isHighlighted?: boolean;
  targetInfo?: TargetInfo | null;
  currentUserId: string | null;
  playerOrder: string[];
  onClick: () => void;
  cellFocusProps?: Record<string, unknown>;
}

export const BackgammonPoint = memo(function BackgammonPoint({
  pointIndex,
  point,
  isTop,
  isSelected,
  isMovable = false,
  isHighlighted = false,
  targetInfo,
  currentUserId,
  playerOrder,
  onClick,
  cellFocusProps,
}: BackgammonPointProps) {
  const { t } = useTranslation();
  const label = [
    point.count === 0 || !point.playerId
      ? t('games.backgammon_v1.a11y.pointEmpty', { n: pointIndex + 1 })
      : t(
          point.playerId === currentUserId
            ? 'games.backgammon_v1.a11y.pointMine'
            : 'games.backgammon_v1.a11y.pointTheirs',
          { n: pointIndex + 1, count: point.count },
        ),
    isSelected ? t('games.backgammon_v1.a11y.selected') : null,
    targetInfo
      ? t(
          targetInfo.isHit
            ? 'games.backgammon_v1.a11y.legalHit'
            : 'games.backgammon_v1.a11y.legalMove',
        )
      : null,
  ]
    .filter(Boolean)
    .join(', ');
  const isEven = pointIndex % 2 === 0;
  const isP0Checker = point.playerId === playerOrder[0];

  const isValidTarget = Boolean(targetInfo);
  const isHitTarget = Boolean(targetInfo?.isHit);

  const maxVisible = 5;
  const displayCount = Math.min(point.count, maxVisible);
  const checkers = Array.from({ length: displayCount });

  const polygonClass = isSelected
    ? 'backgammon-point-svg-selected'
    : isEven
      ? 'backgammon-point-svg-dark'
      : 'backgammon-point-svg-light';

  return (
    <div
      className={cx(
        'relative flex flex-col items-center flex-1 h-full cursor-pointer select-none motion-safe:transition-all duration-200 rounded-sm',
        BOARD_CELL_FOCUS_CLASS,
        isHitTarget &&
          'bg-rose-500/25 ring-2 ring-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.4)]',
        !isHitTarget &&
          isValidTarget &&
          'bg-emerald-500/20 ring-1 ring-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.3)]',
        !isHitTarget && !isValidTarget && 'hover:brightness-110',
      )}
      data-testid={`point-${pointIndex}`}
      role="gridcell"
      aria-label={label}
      aria-selected={isSelected}
      onClick={onClick}
      {...cellFocusProps}
    >
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-90"
        preserveAspectRatio="none"
        viewBox="0 0 100 200"
      >
        <polygon
          className={polygonClass}
          points={isTop ? '0,0 100,0 50,195' : '0,200 100,200 50,5'}
        />
        <circle
          cx="50"
          cy={isTop ? 193 : 7}
          r="2.5"
          className={isSelected ? 'fill-purple-300' : 'fill-white/20'}
        />
      </svg>

      {isHighlighted ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[90%] w-[90%] rounded-full border-[3px] border-indigo-400/80 bg-indigo-500/20 z-15 motion-safe:animate-pulse"
        />
      ) : null}

      <div
        className={cx(
          'relative z-10 flex flex-col items-center w-full px-0.5',
          isTop ? 'justify-start pt-1' : 'justify-end pb-1 mt-auto',
        )}
      >
        {checkers.map((_, i) => {
          const isTopMost = isTop ? i === displayCount - 1 : i === 0;
          const isHighlighted = isSelected && isTopMost;
          const showMovableGlow = isMovable && isTopMost && !isSelected;

          return (
            <div
              className={cx(
                'relative w-5 h-5 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center motion-safe:transition-all duration-150 -my-0.5 sm:-my-1',
                isP0Checker ? 'backgammon-checker-p0' : 'backgammon-checker-p1',
                isHighlighted &&
                  'scale-110 ring-2 ring-purple-400 shadow-lg z-20',
                showMovableGlow &&
                  'ring-1 ring-amber-300/80 shadow-[0_0_8px_rgba(251,191,36,0.5)] motion-safe:animate-pulse z-15',
                !isHighlighted && !showMovableGlow && 'z-10',
              )}
              key={i}
            >
              <div
                className={cx(
                  'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full border pointer-events-none',
                  isP0Checker
                    ? 'backgammon-checker-ring-p0'
                    : 'backgammon-checker-ring-p1',
                )}
              />

              {isTopMost && point.count > maxVisible && (
                <span className="absolute inset-0 flex items-center justify-center text-[9px] sm:text-[10px] font-black text-white bg-black/85 rounded-full">
                  +{point.count - maxVisible + 1}
                </span>
              )}
            </div>
          );
        })}

        {isValidTarget && targetInfo && (
          <div className="my-1.5 flex flex-col items-center gap-0.5 z-20">
            {isHitTarget ? (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white font-black text-[8px] sm:text-[9px] shadow-sm ring-1 ring-rose-300 uppercase tracking-tight">
                ⚔️ HIT
              </span>
            ) : (
              <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-500 text-white font-black text-[9px] sm:text-[10px] flex items-center justify-center shadow-md ring-2 ring-emerald-300">
                +{targetInfo.die}
              </div>
            )}
          </div>
        )}
      </div>

      <span
        className={cx(
          'absolute text-[8px] sm:text-[9px] font-extrabold text-white/40 pointer-events-none',
          isTop ? 'top-0.5' : 'bottom-0.5',
        )}
      >
        {pointIndex + 1}
      </span>
    </div>
  );
});
