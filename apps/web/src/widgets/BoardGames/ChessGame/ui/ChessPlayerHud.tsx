'use client';

import { memo, useMemo } from 'react';
import { InGameAvatar } from '@/features/games/ui/InGameAvatar';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { Board, ChessMove, PieceColor, PlayerClock } from '../types';
import type { ChessPieceStyle } from '../lib/piece-style';
import { ChessPieceIcon } from './ChessPieceIcon';
import { useClockCountdown } from '../hooks/useClockCountdown';
import { formatDigitalClock } from '../lib/clock-format';
import { computeMaterial } from '../lib/material';

interface ChessPlayerHudProps {
  playerId: string;
  name: string;
  color: PieceColor;
  isActive: boolean;
  isGameOver: boolean;
  clocks: Record<PieceColor, PlayerClock> | null;
  currentTurnColor: PieceColor;
  gameCreatedAt: number;
  incrementSeconds?: number;
  board: Board;
  /** Needed so promotions are not mistaken for captures. */
  moveHistory?: readonly ChessMove[];
  pieceStyle?: ChessPieceStyle;
  rating?: number | null;
}

const NO_HISTORY: readonly ChessMove[] = [];

function ChessPlayerHudImpl({
  playerId,
  name,
  color,
  isActive,
  isGameOver,
  clocks,
  currentTurnColor,
  gameCreatedAt,
  incrementSeconds = 0,
  board,
  moveHistory = NO_HISTORY,
  pieceStyle = 'neo',
  rating,
}: ChessPlayerHudProps) {
  const { t } = useTranslation();
  const liveClocks = useClockCountdown({
    clocks,
    currentTurnColor,
    isGameOver,
    gameCreatedAt,
    incrementSeconds,
  });
  const remainingSeconds = clocks ? liveClocks[color] : null;
  const opponentColor: PieceColor = color === 'white' ? 'black' : 'white';
  const colorLabel =
    color === 'white'
      ? t('games.chess_v1.status.white')
      : t('games.chess_v1.status.black');

  const { captured, diff } = useMemo(
    () => computeMaterial(board, moveHistory, color),
    [board, moveHistory, color],
  );

  const capturedLabel = captured
    .map(({ type, count }) => {
      const label = t(`games.chess_v1.board.pieces.${type}`);
      return count > 1 ? `${label} x${count}` : label;
    })
    .join(', ');

  const clockString = formatDigitalClock(remainingSeconds);
  const showUrgency = isActive && !isGameOver && remainingSeconds !== null;
  const isUrgent =
    showUrgency && remainingSeconds <= 10 && remainingSeconds > 0;
  const isWarning =
    showUrgency && remainingSeconds <= 30 && remainingSeconds > 10;

  return (
    <div
      data-active={isActive && !isGameOver ? 'true' : undefined}
      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all duration-200 border backdrop-blur-md ${
        isActive && !isGameOver
          ? 'bg-amber-500/10 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
          : 'bg-[var(--glassBg)] border-[var(--glassBorder)]'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1 mr-2">
        <InGameAvatar playerId={playerId} name={name} size="sm" />
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-[var(--color)] truncate max-w-[130px] sm:max-w-[180px]">
              {name}
            </span>
            <span className="text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase tracking-wider bg-white/5 text-[var(--textSecondary)] border border-white/10">
              {colorLabel}
            </span>
            {rating != null && (
              <span
                className={`text-[9px] px-1.5 py-0.2 rounded font-bold font-mono border ${
                  rating >= 1800
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : rating >= 1200
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                      : 'bg-white/5 text-[var(--textSecondary)] border-white/10'
                }`}
              >
                {rating}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 mt-0.5 min-h-[14px]">
            {captured.length > 0 && (
              <div
                role="img"
                aria-label={t('games.chess_v1.clock.capturedPieces', {
                  pieces: capturedLabel,
                })}
                data-testid={`captured-${color}`}
                className="flex items-center gap-1"
              >
                {captured.map(({ type, count }) => (
                  <div
                    key={type}
                    aria-hidden="true"
                    className="flex items-center text-[10px] text-[var(--textSecondary)]"
                  >
                    <div className="w-3.5 h-3.5 opacity-80">
                      <ChessPieceIcon
                        piece={{ type, color: opponentColor }}
                        pieceStyle={pieceStyle}
                      />
                    </div>
                    {count > 1 && (
                      <span className="text-[9px] font-bold font-mono">
                        x{count}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
            {diff > 0 && (
              <span
                data-testid={`material-${color}`}
                title={t('games.chess_v1.clock.materialAhead', { count: diff })}
                aria-label={t('games.chess_v1.clock.materialAhead', {
                  count: diff,
                })}
                className="text-[9px] font-bold font-mono text-emerald-400 bg-emerald-500/15 px-1 rounded ml-1"
              >
                +{diff}
              </span>
            )}
          </div>
        </div>
      </div>

      <div
        role="timer"
        aria-label={t('games.chess_v1.clock.playerClock', {
          color: colorLabel,
          time: clockString,
        })}
        data-testid={`clock-${color}`}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono transition-all duration-200 ${
          isUrgent
            ? 'bg-red-500/20 border-red-500 text-red-400 motion-safe:animate-pulse'
            : isWarning
              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
              : isActive && !isGameOver
                ? 'bg-white/10 border-amber-400/60 text-white shadow-sm'
                : 'bg-black/30 border-white/5 text-zinc-300'
        }`}
      >
        <div className="flex flex-col items-end" aria-hidden="true">
          <span className="text-sm sm:text-base font-extrabold tracking-wider tabular-nums leading-none">
            {clockString}
          </span>
          {incrementSeconds > 0 && (
            <span className="text-[8px] text-[var(--textSecondary)] opacity-85 font-medium leading-none mt-0.5">
              {t('games.chess_v1.clock.increment', {
                seconds: incrementSeconds,
              })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export const ChessPlayerHud = memo(ChessPlayerHudImpl);
