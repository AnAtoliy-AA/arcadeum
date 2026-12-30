'use client';

import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import { BOARD_CELL_FOCUS_CLASS } from '@/shared/lib/keyboard-navigation';
import { useSoloFullscreen } from '@/features/games/ui/SoloGameContainer';
import { useSudokuTheme } from '../lib/SudokuThemeContext';
import type { SudokuTheme } from '../lib/theme';
import { colOf, findConflicts, isGiven, rowOf } from '../types';
import type { SudokuHint, SudokuState } from '../types';

interface SudokuBoardProps {
  game: SudokuState;
  selected: number | null;
  notesMode: boolean;
  activeDigit?: number | null;
  activeHint?: SudokuHint | null;
  highlightErrors?: boolean;
  onSelect: (index: number | null) => void;
  /** Keyboard focus moved onto a cell: select it without entering a digit. */
  onFocusCell?: (index: number) => void;
}

function boardVars(theme: SudokuTheme): CSSProperties {
  return {
    '--sdk-board-bg': theme.boardBackground,
    '--sdk-board-border': theme.boardBorder,
    '--sdk-cell-bg': theme.cellBackground,
    '--sdk-line-thin': theme.lineThin,
    '--sdk-line-thick': theme.lineThick,
    '--sdk-selected': theme.selectedCell,
    '--sdk-peer': theme.peerCell,
    '--sdk-same': theme.sameNumberCell,
    '--sdk-conflict': theme.conflictColor,
    '--sdk-given': theme.givenColor,
    '--sdk-player-val': theme.playerValueColor,
    '--sdk-note': theme.noteColor,
  } as CSSProperties;
}

export function SudokuBoard({
  game,
  selected,
  notesMode,
  activeDigit,
  activeHint,
  highlightErrors = true,
  onSelect,
  onFocusCell,
}: SudokuBoardProps) {
  const { t } = useTranslation();
  const descriptionId = useId();
  const gridRef = useRef<HTMLDivElement | null>(null);
  const theme = useSudokuTheme();
  const isFullscreen = useSoloFullscreen();
  const conflicts = new Set(
    highlightErrors
      ? Array.from({ length: 81 }, (_, i) => i).flatMap((i) =>
          findConflicts(game.cells, i),
        )
      : [],
  );
  const selectedValue = selected === null ? 0 : game.cells[selected];
  const highlightValue =
    activeDigit !== null && activeDigit !== undefined && activeDigit > 0
      ? activeDigit
      : selectedValue;

  // Arrow keys change `selected`; keep DOM focus on it (roving focus), but
  // only when focus is already inside the board so a click elsewhere or a
  // programmatic selection never steals it.
  useEffect(() => {
    const grid = gridRef.current;
    if (selected === null || !grid?.contains(document.activeElement)) return;
    const cell = grid.querySelector<HTMLElement>(
      `[data-testid="sudoku-cell-${selected}"]`,
    );
    if (cell && cell !== document.activeElement) cell.focus();
  }, [selected]);

  return (
    <div
      ref={gridRef}
      role="grid"
      aria-label="Sudoku"
      aria-describedby={descriptionId}
      style={boardVars(theme)}
      className={cx(
        'mx-auto grid aspect-square w-full grid-cols-9 rounded-2xl sm:rounded-3xl border-2 border-[var(--sdk-board-border)] bg-[var(--sdk-board-bg)] p-1 sm:p-1.5 shadow-2xl backdrop-blur-2xl select-none motion-safe:transition-all motion-safe:duration-200 ring-1 ring-white/10 overflow-hidden',
        isFullscreen
          ? 'max-w-[min(94vw,min(calc(100dvh-14rem),40rem))]'
          : 'max-w-[min(100vw-1rem,min(48vh,24.5rem))] sm:max-w-[min(100vw-2rem,min(50vh,25.5rem))]',
      )}
    >
      <span id={descriptionId} className="sr-only">
        {t('games.sudoku_v1.a11y.board')}
      </span>
      {Array.from({ length: 9 }, (_, rowIdx) => (
        <div key={rowIdx} role="row" className="contents">
          {game.cells.slice(rowIdx * 9, rowIdx * 9 + 9).map((value, colIdx) => {
            const index = rowIdx * 9 + colIdx;
            const row = rowOf(index);
            const col = colOf(index);
            const isSelected = selected === index;
            const isHintTarget = activeHint?.index === index;
            const isHintRelated =
              !isHintTarget &&
              Boolean(activeHint?.relatedIndices.includes(index));
            const isPeer =
              !isSelected &&
              selected !== null &&
              (rowOf(selected) === row ||
                colOf(selected) === col ||
                boxIdOf(selected) === boxIdOf(index));
            const isSameNumber =
              value !== 0 && highlightValue !== 0 && value === highlightValue;
            const hasConflict = conflicts.has(index);
            const given = isGiven(game, index);

            return (
              <button
                key={index}
                type="button"
                role="gridcell"
                aria-selected={isSelected}
                aria-label={cellLabel(t, {
                  row,
                  col,
                  value,
                  given,
                  notes: game.notes[index],
                  conflict: hasConflict,
                })}
                tabIndex={
                  isSelected || (selected === null && index === 0) ? 0 : -1
                }
                onFocus={() => {
                  if (!isSelected) onFocusCell?.(index);
                }}
                data-testid={`sudoku-cell-${index}`}
                onClick={() => onSelect(index)}
                className={cx(
                  'relative flex items-center justify-center font-mono motion-safe:transition-colors select-none',
                  BOARD_CELL_FOCUS_CLASS,
                  col % 3 === 2 && col !== 8
                    ? 'border-r-2 border-r-[var(--sdk-line-thick)]'
                    : 'border-r border-r-[var(--sdk-line-thin)]',
                  row % 3 === 2 && row !== 8
                    ? 'border-b-2 border-b-[var(--sdk-line-thick)]'
                    : 'border-b border-b-[var(--sdk-line-thin)]',
                  isHintTarget
                    ? 'z-20 bg-amber-500/30 ring-2 ring-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.6)] ring-inset font-black motion-safe:animate-pulse'
                    : isHintRelated
                      ? 'bg-amber-400/15'
                      : isSelected
                        ? 'z-10 bg-[var(--sdk-selected)] ring-2 ring-[var(--primary)] shadow-[0_0_12px_var(--primary)] ring-inset font-black'
                        : isSameNumber
                          ? 'bg-[var(--sdk-same)] text-[var(--sdk-player-val)] ring-1 ring-cyan-400/40 ring-inset font-bold'
                          : isPeer
                            ? 'bg-[var(--sdk-peer)]'
                            : 'bg-[var(--sdk-cell-bg)] hover:bg-white/15',
                  hasConflict &&
                    'bg-rose-950/80 text-rose-400 ring-1 ring-rose-500/60 ring-inset',
                )}
              >
                {value !== 0 ? (
                  <span
                    className={cx(
                      'text-lg sm:text-xl tabular-nums',
                      isFullscreen && 'md:text-2xl lg:text-3xl',
                      hasConflict
                        ? 'font-extrabold text-rose-400'
                        : given
                          ? 'font-bold text-[var(--sdk-given)]'
                          : 'font-extrabold text-[var(--sdk-player-val)]',
                    )}
                  >
                    {value}
                  </span>
                ) : (
                  <NotesGrid
                    notes={game.notes[index]}
                    highlightDigit={highlightValue}
                  />
                )}
                {notesMode && isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0.5 top-0 text-[9px] leading-none text-[var(--primaryFg)] opacity-80"
                  >
                    ✎
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function boxIdOf(index: number): number {
  const boxRow = Math.floor(rowOf(index) / 3);
  const boxCol = Math.floor(colOf(index) / 3);
  return boxRow * 3 + boxCol;
}

function NotesGrid({
  notes,
  highlightDigit,
}: {
  notes: number[];
  highlightDigit?: number | null;
}) {
  if (notes.length === 0) return null;
  return (
    <span className="grid h-full w-full grid-cols-3 grid-rows-3 p-[1px]">
      {Array.from({ length: 9 }, (_, i) => i + 1).map((digit) => (
        <span
          key={digit}
          className={cx(
            'flex items-center justify-center font-mono text-[9px] leading-none sm:text-[10px]',
            notes.includes(digit)
              ? digit === highlightDigit
                ? 'text-cyan-300 font-black scale-125'
                : 'text-[var(--sdk-note)] font-medium'
              : 'text-transparent',
          )}
        >
          {digit}
        </span>
      ))}
    </span>
  );
}

interface CellLabelInput {
  row: number;
  col: number;
  value: number;
  given: boolean;
  notes: number[];
  conflict: boolean;
}

function cellLabel(
  t: (key: TranslationKey, params?: Record<string, string | number>) => string,
  { row, col, value, given, notes, conflict }: CellLabelInput,
): string {
  const at = { row: row + 1, col: col + 1 };
  let label: string;
  if (value === 0) {
    label =
      notes.length > 0
        ? t('games.sudoku_v1.a11y.cellNotes', {
            ...at,
            notes: [...notes].sort((a, b) => a - b).join(' '),
          })
        : t('games.sudoku_v1.a11y.cellEmpty', at);
  } else {
    label = t(
      given
        ? 'games.sudoku_v1.a11y.cellGiven'
        : 'games.sudoku_v1.a11y.cellValue',
      { ...at, value },
    );
  }
  return conflict ? `${label}, ${t('games.sudoku_v1.a11y.conflict')}` : label;
}
