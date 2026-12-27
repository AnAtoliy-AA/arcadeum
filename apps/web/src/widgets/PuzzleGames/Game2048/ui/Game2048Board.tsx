'use client';

import { useId, useRef, type CSSProperties } from 'react';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { BOARD_CELL_FOCUS_CLASS } from '@/shared/lib/keyboard-navigation';
import { useSoloFullscreen } from '@/features/games/ui/SoloGameContainer';
import { useGame2048Theme } from '../lib/Game2048ThemeContext';
import type { Game2048Theme } from '../lib/theme';
import type { Direction } from '../types';

interface Game2048BoardProps {
  grid: number[];
  onMove: (direction: Direction) => void;
}

const SWIPE_THRESHOLD = 20;

const TILE_STYLE_MAP: Record<number, string> = {
  2: 'bg-[#eee4da] text-[#776e65] shadow-sm text-2xl sm:text-3xl',
  4: 'bg-[#ede0c8] text-[#776e65] shadow-sm text-2xl sm:text-3xl',
  8: 'bg-[#f2b179] text-[#f9f6f2] shadow-md shadow-orange-500/10 text-2xl sm:text-3xl',
  16: 'bg-[#f59563] text-[#f9f6f2] shadow-md shadow-orange-500/20 text-xl sm:text-2xl',
  32: 'bg-[#f67c5f] text-[#f9f6f2] shadow-md shadow-rose-500/20 text-xl sm:text-2xl',
  64: 'bg-[#f65e3b] text-[#f9f6f2] shadow-md shadow-red-500/25 text-xl sm:text-2xl',
  128: 'bg-[#edcf72] text-[#f9f6f2] shadow-lg shadow-amber-500/30 ring-1 ring-amber-300/40 text-lg sm:text-xl',
  256: 'bg-[#edcc61] text-[#f9f6f2] shadow-lg shadow-amber-500/40 ring-2 ring-amber-300/50 text-lg sm:text-xl',
  512: 'bg-[#edc850] text-[#f9f6f2] shadow-xl shadow-amber-500/50 ring-2 ring-yellow-300/60 text-lg sm:text-xl',
  1024: 'bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-500 text-white shadow-xl shadow-amber-500/50 ring-2 ring-amber-300/70 text-base sm:text-lg font-black',
  2048: 'bg-gradient-to-br from-[#edc22e] via-amber-400 to-yellow-300 text-white shadow-[0_0_24px_rgba(251,191,36,0.65)] ring-2 ring-yellow-200 motion-safe:animate-pulse text-base sm:text-lg font-black',
  4096: 'bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500 text-white shadow-[0_0_24px_rgba(168,85,247,0.7)] ring-2 ring-purple-300 text-base sm:text-lg motion-safe:animate-pulse font-black',
  8192: 'bg-gradient-to-br from-cyan-500 via-teal-500 to-emerald-400 text-white shadow-[0_0_24px_rgba(20,184,166,0.7)] ring-2 ring-cyan-200 text-sm sm:text-base motion-safe:animate-pulse font-black',
};

function getTileClasses(value: number): string {
  if (value === 0) {
    return 'bg-[var(--g2048-empty-cell)] border border-white/5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.4)]';
  }
  return (
    TILE_STYLE_MAP[value] ??
    'bg-gradient-to-br from-amber-500 via-rose-500 to-indigo-600 text-white shadow-[0_0_28px_rgba(236,72,153,0.7)] ring-2 ring-white/80 motion-safe:animate-pulse text-base sm:text-lg'
  );
}

function boardVars(theme: Game2048Theme): CSSProperties {
  return {
    '--g2048-board-bg': theme.boardBackground,
    '--g2048-board-border': theme.boardBorder,
    '--g2048-empty-cell': theme.emptyCell,
    '--g2048-glow': theme.glow,
  } as CSSProperties;
}

export function Game2048Board({ grid, onMove }: Game2048BoardProps) {
  const { t } = useTranslation();
  const descriptionId = useId();
  const theme = useGame2048Theme();
  const isFullscreen = useSoloFullscreen();
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const handleTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
    swiped.current = false;
  };

  const handleTouchMove = (event: React.TouchEvent) => {
    const start = touchStart.current;
    if (!start || swiped.current) return;

    const touch = event.touches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absX < SWIPE_THRESHOLD && absY < SWIPE_THRESHOLD) return;

    swiped.current = true;
    if (absX > absY) {
      onMove(dx > 0 ? 'right' : 'left');
    } else {
      onMove(dy > 0 ? 'down' : 'up');
    }
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    const start = touchStart.current;
    const hadSwiped = swiped.current;
    touchStart.current = null;
    swiped.current = false;

    if (!start || hadSwiped) return;

    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absX < SWIPE_THRESHOLD && absY < SWIPE_THRESHOLD) return;

    if (absX > absY) {
      onMove(dx > 0 ? 'right' : 'left');
    } else {
      onMove(dy > 0 ? 'down' : 'up');
    }
  };

  const handleTouchCancel = () => {
    touchStart.current = null;
    swiped.current = false;
  };

  const handlePointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse') {
      pointerStart.current = { x: event.clientX, y: event.clientY };
    }
  };

  const handlePointerUp = (event: React.PointerEvent) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absX < SWIPE_THRESHOLD && absY < SWIPE_THRESHOLD) return;

    if (absX > absY) {
      onMove(dx > 0 ? 'right' : 'left');
    } else {
      onMove(dy > 0 ? 'down' : 'up');
    }
  };

  const handlePointerCancel = () => {
    pointerStart.current = null;
  };

  return (
    <div
      data-testid="game-2048-board"
      style={boardVars(theme)}
      className={cx(
        'mx-auto aspect-square w-full touch-none rounded-2xl sm:rounded-3xl border-2 border-[var(--g2048-board-border)] bg-[var(--g2048-board-bg)] p-2 sm:p-3 shadow-2xl backdrop-blur-2xl ring-1 ring-white/10 select-none transition-colors duration-200 overflow-hidden',
        isFullscreen
          ? 'max-w-[min(94vw,min(calc(100dvh-12rem),40rem))]'
          : 'max-w-[min(100vw-1rem,min(50vh,25.5rem))] sm:max-w-[min(100vw-2rem,min(52vh,26.5rem))]',
      )}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      <div
        role="grid"
        aria-label="2048 board"
        aria-describedby={descriptionId}
        tabIndex={0}
        className={cx(
          'grid h-full w-full grid-cols-4 grid-rows-4 gap-2 sm:gap-2.5 rounded-xl',
          BOARD_CELL_FOCUS_CLASS,
        )}
      >
        <span id={descriptionId} className="sr-only">
          {t('games.game_2048_v1.a11y.board')}
        </span>
        {Array.from({ length: 4 }, (_, rowIdx) => (
          <div key={rowIdx} role="row" className="contents">
            {grid.slice(rowIdx * 4, rowIdx * 4 + 4).map((value, colIdx) => {
              const index = rowIdx * 4 + colIdx;
              return (
                <div
                  key={index}
                  role="gridcell"
                  aria-label={t(
                    value !== 0
                      ? 'games.game_2048_v1.a11y.cellTile'
                      : 'games.game_2048_v1.a11y.cellEmpty',
                    { row: rowIdx + 1, col: colIdx + 1, value },
                  )}
                  data-testid={`tile-${index}`}
                  className={cx(
                    'flex select-none items-center justify-center rounded-2xl font-black transform-gpu',
                    value !== 0
                      ? 'motion-safe:transition-all motion-safe:duration-150 motion-safe:active:scale-95 motion-safe:animate-in motion-safe:zoom-in-90'
                      : 'motion-safe:transition-colors motion-safe:duration-100',
                    getTileClasses(value),
                    isFullscreen &&
                      (value >= 1024
                        ? 'md:text-2xl lg:text-3xl'
                        : 'md:text-4xl'),
                  )}
                >
                  {value !== 0 && value}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
