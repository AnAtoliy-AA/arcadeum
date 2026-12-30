'use client';

import { memo, useMemo, useCallback, useRef, useLayoutEffect } from 'react';
import { diffBoardMoves } from '../lib/board-diff';
import {
  FILES,
  type Board,
  type ChessPiece,
  type File,
  type Rank,
  type BoardPosition,
  type PieceColor,
} from '../types';
import { useBoardKeyboardNavigation } from '@/shared/lib/a11y';
import { BoardOverlay } from './BoardOverlay';
import { useBoardDrawings } from '../hooks/useBoardDrawings';
import { MemoizedChessCell } from './ChessCell';
import { ChessPieceIcon } from './ChessPieceIcon';
import { usePointerPieceDrag } from '../hooks/usePointerPieceDrag';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { buildSquareLabel } from '../lib/square-label';
import { useShowCoordinates } from '../lib/board-preferences';
import { useChessTheme } from '../lib/ChessThemeContext';
import { boardVars } from '../lib/theme-adapter';
import {
  useBoardThemePreference,
  getBoardThemeCssVars,
} from '../lib/board-theme';
import { useChessPieceStylePreference } from '../lib/piece-style';
import type { ChessPieceStyle } from '../lib/piece-style';
import './styles/animations.scss';

interface ChessBoardProps {
  board: Board;
  myColor: PieceColor | null;
  isFlipped: boolean;
  disabled?: boolean;
  selectedSquare: BoardPosition | null;
  legalMoves: BoardPosition[];
  lastMove: { from: BoardPosition; to: BoardPosition } | null;
  hintMove?: { from: BoardPosition; to: BoardPosition } | null;
  pendingMove?: { from: BoardPosition; to: BoardPosition } | null;
  isCheck: boolean;
  kingPosition: BoardPosition | null;
  ariaLabel?: string;
  pieceStyle?: ChessPieceStyle;
  premoveQueue?: import('../hooks/usePremoveQueue').PremoveStep[];
  onCancelPremoves?: () => void;
  bestMoveArrow?: import('../hooks/useBoardDrawings').Arrow | null;
  threatArrows?: import('../hooks/useBoardDrawings').Arrow[];
  showBestMove?: boolean;
  showThreats?: boolean;
  onSquareClick: (file: File, rank: Rank) => void;
  onDeselectSquare?: () => void;
  onPieceDrop?: (
    fromFile: File,
    fromRank: Rank,
    toFile: File,
    toRank: Rank,
  ) => void;
}

function rankToFile(rank: number): number {
  return 8 - rank;
}

function ChessBoardImpl({
  board,
  myColor,
  isFlipped,
  disabled = false,
  selectedSquare,
  pieceStyle: pieceStyleProp,
  legalMoves,
  lastMove,
  hintMove = null,
  pendingMove = null,
  isCheck,
  kingPosition,
  ariaLabel,
  premoveQueue = [],
  onCancelPremoves,
  bestMoveArrow,
  threatArrows = [],
  showBestMove = false,
  showThreats = false,
  onSquareClick,
  onDeselectSquare,
  onPieceDrop,
}: ChessBoardProps) {
  const theme = useChessTheme();
  const { t } = useTranslation();
  const { showCoordinates } = useShowCoordinates();
  const { activeBoardTheme } = useBoardThemePreference();
  const { pieceStyle: preferredPieceStyle } = useChessPieceStylePreference();
  const pieceStyle = pieceStyleProp ?? preferredPieceStyle ?? 'arcadeum';
  const prevBoardRef = useRef<Board>(board);
  const lastDropRef = useRef<{ to: BoardPosition; at: number } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Slide moved pieces with the Web Animations API: no React state, so a move
  // costs one render instead of three.
  useLayoutEffect(() => {
    const prev = prevBoardRef.current;
    if (prev === board) return;
    prevBoardRef.current = board;
    const grid = gridRef.current;
    if (
      !grid ||
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const drop = lastDropRef.current;
    for (const s of diffBoardMoves(prev, board)) {
      const toFile = FILES[s.toCol];
      const toRank = 8 - s.toRow;
      // A piece the user just dragged is already under their pointer.
      if (
        drop &&
        performance.now() - drop.at < 1500 &&
        drop.to.file === toFile &&
        drop.to.rank === toRank
      )
        continue;
      const el = grid.querySelector<HTMLElement>(
        `[data-testid="chess-${toFile}${toRank}"] [data-piece]`,
      );
      if (!el || typeof el.animate !== 'function') continue;
      const sign = isFlipped ? -1 : 1;
      // Piece box is 82% of a square; translate % is relative to that box.
      const dx = ((s.fromCol - s.toCol) * sign * 100) / 0.82;
      const dy = ((s.fromRow - s.toRow) * sign * 100) / 0.82;
      el.animate(
        [
          { transform: `translate(${dx}%, ${dy}%)`, zIndex: 30 },
          { transform: 'translate(0, 0)', zIndex: 30 },
        ],
        { duration: 180, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      );
    }
  }, [board, isFlipped]);

  const { arrows, circles, addArrow, toggleCircle, clearDrawings } =
    useBoardDrawings();

  const pieceAt = useCallback(
    (sq: BoardPosition) => board[8 - sq.rank]?.[FILES.indexOf(sq.file)] ?? null,
    [board],
  );
  const canDrag = useCallback(
    (sq: BoardPosition) => {
      const piece = pieceAt(sq);
      return !!piece && piece.color === myColor;
    },
    [pieceAt, myColor],
  );
  const handleDragStart = useCallback(
    (from: BoardPosition) => {
      // Select the piece so its legal-move dots show while dragging.
      if (
        selectedSquare?.file !== from.file ||
        selectedSquare?.rank !== from.rank
      )
        onSquareClick(from.file, from.rank);
    },
    [selectedSquare, onSquareClick],
  );
  const handleDrop = useCallback(
    (from: BoardPosition, to: BoardPosition) => {
      lastDropRef.current = { to, at: performance.now() };
      if (onPieceDrop) onPieceDrop(from.file, from.rank, to.file, to.rank);
      else onSquareClick(to.file, to.rank);
    },
    [onPieceDrop, onSquareClick],
  );
  const { drag, handlers: dragHandlers } = usePointerPieceDrag({
    gridRef,
    isFlipped,
    enabled: !disabled,
    canDrag,
    onDragStart: handleDragStart,
    onDrop: handleDrop,
  });
  const dragPiece = drag ? pieceAt(drag.from) : null;

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      const rank = (8 - row) as Rank;
      const file = FILES[col];
      onSquareClick(file, rank);
    },
    [onSquareClick],
  );

  const { gridProps, getCellProps } = useBoardKeyboardNavigation({
    rows: 8,
    cols: 8,
    disabled,
    onActivate: ({ row, col }) => handleCellClick(row, col),
    onDeselect: onDeselectSquare,
  });

  const rows = useMemo(() => {
    const ranks: Rank[] = [8, 7, 6, 5, 4, 3, 2, 1];
    const files: File[] = [...FILES];
    if (isFlipped) {
      ranks.reverse();
      files.reverse();
    }
    return { ranks, files };
  }, [isFlipped]);

  const isSelected = useCallback(
    (file: File, rank: Rank) =>
      selectedSquare?.file === file && selectedSquare?.rank === rank,
    [selectedSquare],
  );

  const legalSet = useMemo(
    () => new Set(legalMoves.map((m) => `${m.file}${m.rank}`)),
    [legalMoves],
  );
  const isLegalTarget = useCallback(
    (file: File, rank: Rank) => legalSet.has(`${file}${rank}`),
    [legalSet],
  );

  const isLastMove = useCallback(
    (file: File, rank: Rank) =>
      (lastMove?.from.file === file && lastMove?.from.rank === rank) ||
      (lastMove?.to.file === file && lastMove?.to.rank === rank),
    [lastMove],
  );

  const isHintMove = useCallback(
    (file: File, rank: Rank) =>
      (hintMove?.from.file === file && hintMove?.from.rank === rank) ||
      (hintMove?.to.file === file && hintMove?.to.rank === rank),
    [hintMove],
  );

  const isPendingMove = useCallback(
    (file: File, rank: Rank) =>
      (pendingMove?.from.file === file && pendingMove?.from.rank === rank) ||
      (pendingMove?.to.file === file && pendingMove?.to.rank === rank),
    [pendingMove],
  );

  const isKingInCheck = useCallback(
    (file: File, rank: Rank) =>
      isCheck && kingPosition?.file === file && kingPosition?.rank === rank,
    [isCheck, kingPosition],
  );

  const vars = useMemo(() => {
    const bVars = boardVars(theme);
    const themeVars = getBoardThemeCssVars(activeBoardTheme);
    return {
      ...bVars,
      ...themeVars,
    } as import('react').CSSProperties;
  }, [theme, activeBoardTheme]);

  return (
    <div
      role="grid"
      aria-label={ariaLabel}
      className="relative w-full h-full max-h-full aspect-square p-1.5 sm:p-2.5 rounded-2xl bg-[var(--chess-board-bg)] border border-[var(--glassBorder)] shadow-2xl backdrop-blur-xl transition-all duration-300 touch-manipulation select-none"
      style={vars}
      {...gridProps}
    >
      <BoardOverlay
        arrows={arrows}
        circles={circles}
        isFlipped={isFlipped}
        premoveQueue={premoveQueue}
        bestMoveArrow={bestMoveArrow}
        threatArrows={threatArrows}
        showBestMove={showBestMove}
        showThreats={showThreats}
        onAddArrow={addArrow}
        onToggleCircle={toggleCircle}
        onClear={clearDrawings}
        onCancelPremoves={onCancelPremoves}
      >
        <div
          ref={gridRef}
          className="relative z-10 w-full h-full aspect-square rounded-xl overflow-hidden shadow-inner border border-white/10 flex flex-col"
          {...dragHandlers}
        >
          {rows.ranks.map((rank) => (
            <div key={rank} role="row" className="flex flex-1">
              {rows.files.map((file) => {
                const rowIdx = rankToFile(rank);
                const colIdx = FILES.indexOf(file);
                const piece: ChessPiece | null =
                  board[rowIdx]?.[colIdx] ?? null;
                const isLight = (rowIdx + colIdx) % 2 === 0;
                const selected = isSelected(file, rank);
                const legalTarget = isLegalTarget(file, rank);
                const lastMoved = isLastMove(file, rank);
                const hintMoved = isHintMove(file, rank);
                const pendingTarget = isPendingMove(file, rank);
                const kingCheck = isKingInCheck(file, rank);
                const isMyPiece = piece?.color === myColor;
                const isPremoveGhost = premoveQueue.some(
                  (p) => p.to.file === file && p.to.rank === rank,
                );
                const canInteract =
                  !disabled && (isMyPiece || legalTarget || isPremoveGhost);
                const isDragOver =
                  drag?.over?.file === file && drag?.over?.rank === rank;
                const isDragSource =
                  drag?.from.file === file && drag?.from.rank === rank;
                const isLastFile = rows.files[rows.files.length - 1] === file;
                const navRow = rows.ranks.indexOf(rank);
                const navCol = rows.files.indexOf(file);

                return (
                  <MemoizedChessCell
                    key={`${file}-${rank}`}
                    file={file}
                    rank={rank}
                    piece={piece}
                    isLight={isLight}
                    selected={selected}
                    legalTarget={legalTarget}
                    lastMoved={lastMoved}
                    hintMoved={hintMoved}
                    pendingTarget={pendingTarget}
                    kingCheck={kingCheck}
                    isDragOver={isDragOver}
                    isDragSource={isDragSource}
                    isMyPiece={isMyPiece}
                    isPremoveGhost={isPremoveGhost}
                    canInteract={canInteract}
                    isLastFile={isLastFile}
                    isBottomRank={rows.ranks[rows.ranks.length - 1] === rank}
                    showCoordinates={showCoordinates}
                    ariaLabel={buildSquareLabel(t, {
                      file,
                      rank,
                      piece,
                      selected,
                      legalTarget,
                      lastMoved,
                      kingCheck,
                      hintMoved,
                    })}
                    disabled={disabled}
                    cellFocusProps={getCellProps(navRow, navCol)}
                    pieceStyle={pieceStyle}
                    onSquareClick={onSquareClick}
                  />
                );
              })}
            </div>
          ))}
          {drag && dragPiece && (
            <div
              aria-hidden="true"
              data-testid="chess-drag-ghost"
              className="pointer-events-none absolute z-40 w-[14%] h-[14%] -translate-x-1/2 -translate-y-1/2 drop-shadow-xl"
              style={{ left: drag.x, top: drag.y }}
            >
              <ChessPieceIcon piece={dragPiece} pieceStyle={pieceStyle} />
            </div>
          )}
        </div>
      </BoardOverlay>
    </div>
  );
}

export const ChessBoard = memo(ChessBoardImpl);
