'use client';

import { memo, useCallback, useMemo, useState } from 'react';
import { cx } from '@arcadeum/ui/utils/cx';
import { useBoardKeyboardNavigation } from '@/shared/lib/a11y';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { GO_COLUMN_LABELS, goCellName } from '../lib/moveAnnouncement';
import { STAR_POINTS, type Cell, type Point, type StoneColor } from '../types';
import { previewMove, type MovePreview } from '../lib/movePreview';
import { computeTerritory, type TerritoryPoint } from '../lib/territory';

const COLUMN_LABELS = GO_COLUMN_LABELS;

interface GoBoardProps {
  board: Cell[][];
  size: number;
  disabled: boolean;
  lastMove: Point | null;
  koPoint: Point | null;
  myColor: StoneColor | null;
  ariaLabel?: string;
  showTerritory?: boolean;
  highlightedCells?: { row: number; col: number }[];
  onCellClick: (row: number, col: number) => void;
}

interface CellProps {
  row: number;
  col: number;
  size: number;
  cell: Cell;
  isStar: boolean;
  isLastMove: boolean;
  isKo: boolean;
  disabled: boolean;
  myColor: StoneColor | null;
  focusProps: Record<string, unknown>;
  isHighlighted: boolean;
  onCellClick: (row: number, col: number) => void;
  onHover: (row: number, col: number) => void;
  onHoverEnd: () => void;
  preview: MovePreview | null;
  territory: TerritoryPoint | undefined;
  isCaptured?: boolean;
}

const CellRenderer = memo(function CellRenderer({
  row,
  col,
  size,
  cell,
  isStar,
  isLastMove,
  isKo,
  disabled,
  myColor,
  focusProps,
  isHighlighted,
  onCellClick,
  onHover,
  onHoverEnd,
  preview,
  territory,
  isCaptured,
}: CellProps) {
  const { t } = useTranslation();
  const cellName = goCellName(row, col, size);
  const stateLabel = t(
    cell
      ? `games.go_v1.a11y.${cell}`
      : isKo
        ? 'games.go_v1.a11y.ko'
        : 'games.go_v1.a11y.empty',
  );
  const handleClick = useCallback(() => {
    if (!disabled && cell === null) onCellClick(row, col);
  }, [disabled, cell, onCellClick, row, col]);

  const handleMouseEnter = useCallback(() => {
    if (!disabled && cell === null && myColor) onHover(row, col);
  }, [disabled, cell, myColor, onHover, row, col]);

  const handleMouseLeave = useCallback(() => {
    onHoverEnd();
  }, [onHoverEnd]);

  const isLeftEdge = col === 0;
  const isRightEdge = col === size - 1;
  const isTopEdge = row === 0;
  const isBottomEdge = row === size - 1;

  const showWarning = preview && !disabled && cell === null && !isKo && myColor;
  const warningText = showWarning
    ? preview.isSelfCapture
      ? t('games.go_v1.a11y.selfCapture')
      : preview.capturedStones > 0
        ? t('games.go_v1.a11y.capture', { count: preview.capturedStones })
        : null
    : null;

  const isTerritory = Boolean(
    territory && territory.owner !== 'neutral' && !cell,
  );

  return (
    <button
      type="button"
      role="gridcell"
      data-testid={`go-cell-${row}-${col}`}
      data-board-cell={`${row}:${col}`}
      // aria-disabled keeps taken points focusable for arrow-key browsing.
      aria-disabled={disabled || cell !== null ? true : undefined}
      aria-label={t('games.go_v1.a11y.cell', {
        cell: cellName,
        state: stateLabel,
      })}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cx(
        'group relative m-0 flex flex-1 h-full w-full min-h-0 min-w-0 items-center justify-center p-0 border-0 bg-transparent aspect-square outline-none',
        disabled || cell !== null ? 'cursor-default' : 'cursor-pointer',
        'focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:z-20',
      )}
      {...focusProps}
    >
      {isTerritory && territory ? (
        <span
          aria-hidden="true"
          data-testid={`go-territory-${territory.owner}`}
          className={cx(
            'pointer-events-none absolute inset-[6%] rounded-sm z-[1]',
            territory.owner === 'black' ? 'bg-black/20' : 'bg-white/40',
          )}
        />
      ) : null}

      <span
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute top-1/2 -translate-y-1/2 h-[1.5px] bg-[#5c3008]/75 z-0',
          isLeftEdge
            ? 'left-1/2 right-0'
            : isRightEdge
              ? 'left-0 right-1/2'
              : 'left-0 right-0',
        )}
      />

      <span
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute left-1/2 -translate-x-1/2 w-[1.5px] bg-[#5c3008]/75 z-0',
          isTopEdge
            ? 'top-1/2 bottom-0'
            : isBottomEdge
              ? 'top-0 bottom-1/2'
              : 'top-0 bottom-0',
        )}
      />

      {isStar && !cell ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-[#4a2404] shadow-sm z-0"
        />
      ) : null}

      {!disabled && cell === null && !isKo && myColor ? (
        <span
          aria-hidden="true"
          className={cx(
            'pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[82%] w-[82%] rounded-full opacity-0 motion-safe:transition-opacity duration-150 group-hover:opacity-40 z-10',
            myColor === 'black'
              ? 'bg-black shadow-md'
              : 'bg-white shadow-md border border-slate-300',
          )}
        />
      ) : null}

      {cell ? (
        <span
          aria-hidden="true"
          className={cx(
            'pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[84%] w-[84%] rounded-full z-10',
            isCaptured
              ? 'motion-safe:animate-capture-remove'
              : 'motion-safe:transition-transform duration-100',
            cell === 'black'
              ? 'bg-gradient-to-br from-[#3a3d40] via-[#1c1d1f] to-[#0a0a0b] shadow-[0_4px_8px_rgba(0,0,0,0.7),inset_0_2px_4px_rgba(255,255,255,0.3)] border border-black/40'
              : 'bg-gradient-to-br from-[#ffffff] via-[#f0f3f6] to-[#d6dce3] shadow-[0_4px_8px_rgba(0,0,0,0.4),inset_0_2px_4px_rgba(255,255,255,0.9)] border border-slate-300',
          )}
        >
          {isLastMove ? (
            <span
              className={cx(
                'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[36%] w-[36%] rounded-full border-2',
                cell === 'black' ? 'border-white/90' : 'border-neutral-900/90',
              )}
            />
          ) : null}
        </span>
      ) : null}

      {isKo ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[50%] w-[50%] rounded-full border-2 border-dashed border-red-500/80 z-10"
        />
      ) : null}

      {isHighlighted ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[90%] w-[90%] rounded-full border-[3px] border-indigo-400/80 bg-indigo-500/20 z-15 motion-safe:animate-pulse"
        />
      ) : null}

      {warningText && preview ? (
        <span
          aria-hidden="true"
          className={cx(
            'pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-1 text-[10px] font-bold z-30 shadow-lg',
            preview.isSelfCapture
              ? 'bg-red-600 text-white'
              : 'bg-amber-500 text-black',
          )}
        >
          {warningText}
        </span>
      ) : null}
    </button>
  );
});

function GoBoardImpl({
  board,
  size,
  disabled,
  lastMove,
  koPoint,
  myColor,
  ariaLabel = 'Go board',
  showTerritory = false,
  highlightedCells = [],
  onCellClick,
}: GoBoardProps) {
  const [hoveredCell, setHoveredCell] = useState<Point | null>(null);

  const stars = useMemo(() => {
    const set = new Set<string>();
    for (const [r, c] of STAR_POINTS[size] ?? []) set.add(`${r}:${c}`);
    return set;
  }, [size]);

  const preview = useMemo(() => {
    if (!hoveredCell || !myColor || disabled) return null;
    return previewMove(board, myColor, hoveredCell.row, hoveredCell.col);
  }, [board, hoveredCell, myColor, disabled]);

  const territoryMap = useMemo(() => {
    if (!showTerritory) return new Map<string, TerritoryPoint>();
    const points = computeTerritory(board);
    const map = new Map<string, TerritoryPoint>();
    for (const p of points) map.set(`${p.row}:${p.col}`, p);
    return map;
  }, [board, showTerritory]);

  const handleHover = useCallback((row: number, col: number) => {
    setHoveredCell({ row, col });
  }, []);

  const handleHoverEnd = useCallback(() => {
    setHoveredCell(null);
  }, []);

  const handleActivate = useCallback(
    ({ row, col }: { row: number; col: number }) => {
      if (!disabled && board[row]?.[col] === null) onCellClick(row, col);
    },
    [board, disabled, onCellClick],
  );

  const { gridProps, getCellProps } = useBoardKeyboardNavigation({
    rows: size,
    cols: size,
    onActivate: handleActivate,
  });

  return (
    <div
      data-testid="go-board-wrapper"
      className="flex justify-center items-center w-full select-none p-1"
    >
      <div className="relative">
        <div className="flex absolute -top-5 left-0 right-0 justify-around px-[3.5%]">
          {Array.from({ length: size }, (_, i) => (
            <span
              key={`col-${i}`}
              aria-hidden="true"
              className="text-[10px] font-mono text-amber-900/60 w-0 text-center"
            >
              {COLUMN_LABELS[i]}
            </span>
          ))}
        </div>

        <div className="flex absolute -left-4 top-0 bottom-0 flex-col justify-around py-[3.5%]">
          {Array.from({ length: size }, (_, i) => (
            <span
              key={`row-${i}`}
              aria-hidden="true"
              className="text-[10px] font-mono text-amber-900/60 h-0 flex items-center"
            >
              {size - i}
            </span>
          ))}
        </div>

        <div
          role="grid"
          aria-label={ariaLabel}
          data-testid="go-board"
          className="w-[min(88vw,520px)] h-[min(88vw,520px)] aspect-square flex flex-col rounded-2xl border-[6px] border-[#8a4b14] bg-gradient-to-br from-[#e4a853] via-[#d1913c] to-[#b87828] p-3 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.3)] ring-1 ring-amber-900/50 shrink-0"
          {...gridProps}
        >
          {board.map((row, rowIdx) => (
            <div
              key={`row-${rowIdx}`}
              role="row"
              className="flex flex-1 w-full h-full min-h-0 min-w-0"
            >
              {row.map((cell, colIdx) => (
                <CellRenderer
                  key={`${rowIdx}-${colIdx}`}
                  row={rowIdx}
                  col={colIdx}
                  size={size}
                  cell={cell}
                  isStar={stars.has(`${rowIdx}:${colIdx}`)}
                  isLastMove={
                    !!lastMove &&
                    lastMove.row === rowIdx &&
                    lastMove.col === colIdx
                  }
                  isKo={
                    !!koPoint &&
                    koPoint.row === rowIdx &&
                    koPoint.col === colIdx
                  }
                  disabled={disabled}
                  myColor={myColor}
                  focusProps={getCellProps(rowIdx, colIdx)}
                  isHighlighted={highlightedCells.some(
                    (c) => c.row === rowIdx && c.col === colIdx,
                  )}
                  onCellClick={onCellClick}
                  onHover={handleHover}
                  onHoverEnd={handleHoverEnd}
                  preview={
                    hoveredCell?.row === rowIdx && hoveredCell?.col === colIdx
                      ? preview
                      : null
                  }
                  territory={territoryMap.get(`${rowIdx}:${colIdx}`)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const GoBoard = memo(GoBoardImpl);
