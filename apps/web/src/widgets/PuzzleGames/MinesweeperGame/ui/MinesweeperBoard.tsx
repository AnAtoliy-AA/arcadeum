'use client';

import {
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import { useBoardKeyboardNavigation } from '@/shared/lib/a11y';
import { BOARD_CELL_FOCUS_CLASS } from '@/shared/lib/keyboard-navigation';
import { useSoloFullscreen } from '@/features/games/ui/SoloGameContainer';
import { useMinesweeperTheme } from '../lib/MinesweeperThemeContext';
import type { MinesweeperTheme } from '../lib/theme';
import { neighbors, type Cell, type MinesweeperState } from '../types';

type Translate = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;
type FocusProps = Record<string, unknown>;

interface MinesweeperBoardProps {
  game: MinesweeperState;
  flagMode: boolean;
  onReveal: (index: number) => void;
  onFlag: (index: number) => void;
  onPressingChange?: (pressing: boolean) => void;
}

const LONG_PRESS_MS = 350;

const NUMBER_COLOR_CLASSES: Record<number, string> = {
  1: 'text-blue-600 dark:text-blue-400',
  2: 'text-emerald-600 dark:text-emerald-400',
  3: 'text-red-600 dark:text-red-400',
  4: 'text-purple-600 dark:text-purple-400',
  5: 'text-pink-600 dark:text-pink-400',
  6: 'text-cyan-600 dark:text-cyan-400',
  7: 'text-amber-600 dark:text-amber-400',
  8: 'text-slate-600 dark:text-slate-400',
};

const GRID_COLS_BY_WIDTH: Record<number, string> = {
  9: 'grid-cols-9',
  16: 'grid-cols-[repeat(16,minmax(0,1fr))]',
  22: 'grid-cols-[repeat(22,minmax(0,1fr))]',
  30: 'grid-cols-[repeat(30,minmax(0,1fr))]',
};

function boardVars(theme: MinesweeperTheme): CSSProperties {
  return {
    '--ms-board-bg': theme.boardBackground,
    '--ms-board-border': theme.boardBorder,
    '--ms-cell-hidden-border': theme.cellHiddenBorder,
    '--ms-cell-hidden-hover': theme.cellHiddenHover,
    '--ms-cell-revealed': theme.cellRevealed,
    '--ms-cell-revealed-border': theme.cellRevealedBorder,
    '--ms-flag-color': theme.flagColor,
  } as CSSProperties;
}

export function MinesweeperBoard({
  game,
  flagMode,
  onReveal,
  onFlag,
  onPressingChange,
}: MinesweeperBoardProps) {
  const { t } = useTranslation();
  const descriptionId = useId();
  const theme = useMinesweeperTheme();
  const isFullscreen = useSoloFullscreen();
  const [hoveredChordIndex, setHoveredChordIndex] = useState<number | null>(
    null,
  );
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressClick = useRef(false);
  const playing = game.status === 'playing';
  const { gridProps, getCellProps, focused } = useBoardKeyboardNavigation({
    rows: game.height,
    cols: game.width,
    onActivate: ({ row, col }) => {
      const index = row * game.width + col;
      if (flagMode) onFlag(index);
      else onReveal(index);
    },
  });
  const { onKeyDown: navKeyDown, ...gridRest } = gridProps;
  const handleGridKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (
      (event.key === 'f' || event.key === 'F') &&
      focused &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      // The solo container maps F to fullscreen with a `document` listener
      // (React's root listener is on the same node, so stopPropagation is not
      // enough). Inside the grid F means flag.
      event.nativeEvent.stopImmediatePropagation();
      if (playing) onFlag(focused.row * game.width + focused.col);
      return;
    }
    navKeyDown(event);
  };

  const chordTargets = useMemo(() => {
    if (hoveredChordIndex === null) return null;
    const cell = game.cells[hoveredChordIndex];
    if (!cell || cell.state !== 'revealed' || cell.adjacent === 0) return null;
    const nList = neighbors(game, hoveredChordIndex);
    const flagCount = nList.filter(
      (n) => game.cells[n]?.state === 'flagged',
    ).length;
    if (flagCount !== cell.adjacent) return null;
    const set = new Set<number>();
    for (const n of nList) {
      if (game.cells[n]?.state === 'hidden') set.add(n);
    }
    return set.size > 0 ? set : null;
  }, [game, hoveredChordIndex]);

  const clearPressTimer = useCallback(() => {
    if (longPressTimer.current !== null) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const startPress = (index: number) => {
    clearPressTimer();
    suppressClick.current = false;
    onPressingChange?.(true);
    longPressTimer.current = setTimeout(() => {
      longPressTimer.current = null;
      const cell = game.cells[index];
      if (!cell || cell.state === 'revealed') return;
      suppressClick.current = true;
      onFlag(index);
    }, LONG_PRESS_MS);
  };

  const endPress = () => {
    clearPressTimer();
    onPressingChange?.(false);
  };

  const handleCellClick = (index: number) => {
    clearPressTimer();
    onPressingChange?.(false);
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (flagMode) onFlag(index);
    else onReveal(index);
  };

  const handleContextMenu = (index: number) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    onFlag(index);
  };

  const gridColsClass = GRID_COLS_BY_WIDTH[game.width] ?? 'grid-cols-9';

  return (
    <div className="flex w-full justify-center items-center overflow-x-auto p-1 overscroll-contain">
      <div
        style={boardVars(theme)}
        className={cx(
          'w-max max-w-full h-fit self-center rounded-2xl sm:rounded-3xl border-2 border-[var(--ms-board-border)] bg-[var(--ms-board-bg)] shadow-2xl backdrop-blur-2xl ring-1 ring-white/10 select-none transition-colors duration-200 overflow-hidden',
          isFullscreen ? 'p-2 sm:p-3.5' : 'p-1.5 sm:p-3',
        )}
        role="grid"
        aria-label={t('games.minesweeper_v1.board.label')}
        aria-describedby={descriptionId}
        data-testid="minesweeper-board"
        {...gridRest}
        onKeyDown={handleGridKeyDown}
        onKeyUp={(event) => {
          // Firefox fires a click on Space keyup; activation is already done.
          if (event.key === ' ') event.preventDefault();
        }}
      >
        <span id={descriptionId} className="sr-only">
          {t('games.minesweeper_v1.a11y.board', {
            width: game.width,
            height: game.height,
            mines: game.mineCount,
          })}
        </span>
        <div className={cx('grid w-max gap-1 p-0.5', gridColsClass)}>
          {Array.from({ length: game.height }, (_, rowIdx) => (
            <div key={rowIdx} role="row" className="contents">
              {game.cells
                .slice(rowIdx * game.width, rowIdx * game.width + game.width)
                .map((cell, colIdx) => {
                  const index = rowIdx * game.width + colIdx;
                  return (
                    <MineCell
                      key={`${game.difficulty}-${index}`}
                      cell={cell}
                      row={rowIdx}
                      col={colIdx}
                      focusProps={getCellProps(rowIdx, colIdx)}
                      isBeginner={game.width <= 9}
                      isCompact={game.width > 16}
                      isFullscreen={isFullscreen}
                      isChordTarget={chordTargets?.has(index) ?? false}
                      lost={game.status === 'lost'}
                      onReveal={() => handleCellClick(index)}
                      onFlag={() => handleContextMenu(index)}
                      onPressStart={() => startPress(index)}
                      onPressEnd={endPress}
                      onHoverChord={(active) =>
                        setHoveredChordIndex(active ? index : null)
                      }
                    />
                  );
                })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MineCell({
  cell,
  row,
  col,
  focusProps,
  isBeginner,
  isCompact,
  isFullscreen,
  isChordTarget,
  lost,
  onReveal,
  onFlag,
  onPressStart,
  onPressEnd,
  onHoverChord,
}: {
  cell: Cell;
  row: number;
  col: number;
  focusProps: FocusProps;
  isBeginner?: boolean;
  isCompact?: boolean;
  isFullscreen?: boolean;
  isChordTarget?: boolean;
  lost: boolean;
  onReveal: () => void;
  onFlag: () => void;
  onPressStart: () => void;
  onPressEnd: () => void;
  onHoverChord?: (active: boolean) => void;
}) {
  const { t } = useTranslation();
  const revealed = cell.state === 'revealed';
  const showMine = revealed && cell.mine;

  return (
    <button
      type="button"
      role="gridcell"
      {...focusProps}
      className={cx(
        'flex aspect-square items-center justify-center font-mono font-extrabold motion-safe:transition-all select-none touch-manipulation',
        BOARD_CELL_FOCUS_CLASS,
        isBeginner
          ? isFullscreen
            ? 'h-9 w-9 min-w-[36px] sm:h-11 sm:w-11 sm:min-w-[44px] md:h-12 md:w-12 md:min-w-[48px] lg:h-13 lg:w-13 lg:min-w-[52px] xl:h-14 xl:w-14 xl:min-w-[56px] rounded-xl text-base sm:text-lg lg:text-xl'
            : 'h-8 w-8 min-w-[32px] sm:h-9.5 sm:w-9.5 sm:min-w-[38px] md:h-11 md:w-11 md:min-w-[44px] rounded-xl text-sm sm:text-base md:text-lg'
          : isCompact
            ? isFullscreen
              ? 'h-5.5 w-5.5 min-w-[22px] sm:h-6 sm:w-6 sm:min-w-[24px] md:h-6.5 md:w-6.5 md:min-w-[26px] lg:h-7 lg:w-7 lg:min-w-[28px] xl:h-7.5 xl:w-7.5 xl:min-w-[30px] rounded-md text-xs sm:text-sm'
              : 'h-5.5 w-5.5 min-w-[22px] sm:h-6.5 sm:w-6.5 sm:min-w-[26px] md:h-7 md:w-7 md:min-w-[28px] rounded-md text-xs sm:text-sm'
            : isFullscreen
              ? 'h-7 w-7 min-w-[28px] sm:h-7.5 sm:w-7.5 sm:min-w-[30px] md:h-8 md:w-8 md:min-w-[32px] lg:h-8.5 lg:w-8.5 lg:min-w-[34px] xl:h-9 xl:w-9 xl:min-w-[36px] rounded-lg text-xs sm:text-sm'
              : 'h-6 w-6 min-w-[24px] sm:h-7 sm:w-7 sm:min-w-[28px] md:h-7.5 md:w-7.5 md:min-w-[30px] lg:h-8 lg:w-8 lg:min-w-[32px] rounded-lg text-xs sm:text-sm',
        revealed
          ? 'cursor-default border border-black/50 border-t-black/70 border-l-black/70 border-b-white/10 border-r-white/10 bg-black/60 text-[var(--color)] shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]'
          : isChordTarget
            ? 'cursor-pointer border border-cyan-400 bg-cyan-500/25 text-cyan-200 ring-2 ring-cyan-400/80 shadow-[0_0_12px_rgba(34,211,238,0.5)] brightness-125 motion-safe:scale-[1.04] z-10'
            : 'cursor-pointer border border-white/20 border-t-white/40 border-l-white/30 border-b-black/40 border-r-black/40 bg-gradient-to-b from-white/20 via-white/10 to-black/25 text-[var(--color)] shadow-[0_2px_4px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.3)] hover:border-[var(--ms-flag-color)] hover:bg-[var(--ms-cell-hidden-hover)] motion-safe:active:scale-95 active:shadow-inner active:brightness-90',
        showMine &&
          lost &&
          'border-red-500 bg-red-600/30 text-red-400 shadow-[0_0_12px_rgba(239,68,68,0.5)]',
      )}
      onClick={onReveal}
      onContextMenu={(event) => {
        event.preventDefault();
        onFlag();
      }}
      onMouseEnter={() => {
        if (revealed && cell.adjacent > 0) onHoverChord?.(true);
      }}
      onMouseLeave={() => {
        if (revealed && cell.adjacent > 0) onHoverChord?.(false);
      }}
      onPointerDown={onPressStart}
      onPointerUp={onPressEnd}
      onPointerLeave={onPressEnd}
      onPointerCancel={onPressEnd}
      aria-label={cellAriaLabel(cell, row, col, t)}
    >
      {cell.state === 'flagged' ? (
        <span
          aria-hidden="true"
          className={cx(
            'select-none drop-shadow-[0_0_6px_var(--ms-flag-color)]',
            isCompact
              ? isFullscreen
                ? 'text-xs sm:text-lg'
                : 'text-xs sm:text-base'
              : isFullscreen
                ? 'text-lg sm:text-2xl'
                : 'text-base sm:text-lg',
          )}
        >
          🚩
        </span>
      ) : showMine ? (
        <span
          aria-hidden="true"
          className={
            isCompact
              ? isFullscreen
                ? 'text-xs sm:text-lg select-none'
                : 'text-xs sm:text-base select-none'
              : isFullscreen
                ? 'text-lg sm:text-2xl select-none'
                : 'text-base sm:text-lg select-none'
          }
        >
          💣
        </span>
      ) : revealed && cell.adjacent > 0 ? (
        <span
          aria-hidden="true"
          className={cx(
            'drop-shadow-xs font-black',
            NUMBER_COLOR_CLASSES[cell.adjacent] ?? 'text-[var(--color)]',
          )}
        >
          {cell.adjacent}
        </span>
      ) : null}
    </button>
  );
}

function cellAriaLabel(
  cell: Cell,
  row: number,
  col: number,
  t: Translate,
): string {
  const at = { row: row + 1, col: col + 1 };
  if (cell.state === 'flagged')
    return t('games.minesweeper_v1.a11y.cellFlagged', at);
  if (cell.state === 'hidden')
    return t('games.minesweeper_v1.a11y.cellHidden', at);
  if (cell.mine) return t('games.minesweeper_v1.a11y.cellMine', at);
  return cell.adjacent > 0
    ? t('games.minesweeper_v1.a11y.cellNumber', { ...at, count: cell.adjacent })
    : t('games.minesweeper_v1.a11y.cellEmpty', at);
}
