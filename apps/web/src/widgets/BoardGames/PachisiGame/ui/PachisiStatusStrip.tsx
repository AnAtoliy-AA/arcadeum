'use client';

import { useTranslation } from '@/shared/i18n/useTranslation';
import { PachisiTokenView } from './PachisiTokenView';
import { TEAM_ACCENTS, partnerOf, teamOfPlayer } from '../lib/teams';
import type { PachisiClientState } from '../types';

interface PachisiStatusStripProps {
  snapshot: PachisiClientState;
  currentUserId: string | null;
  myTurn: boolean;
  canRoll: boolean;
  canMove: boolean;
  movableCount: number;
  isGameOver: boolean;
  actionBusy?: boolean;
  lastDie: number | null;
  myLastDie?: number | null;
  lastRollerId?: string | null;
  isLastRollNoMoves?: boolean;
  finishedCounts: Map<string, number>;
  onPassTurn?: () => void;
  /** Team mode: the viewer finished and now moves the partner's tokens. */
  movingPartner?: boolean;
}

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 8.5L8 3l6 5.5V13a1 1 0 01-1 1H3a1 1 0 01-1-1V8.5z" />
      <path d="M6 14V9h4v5" />
    </svg>
  );
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 1l1.5 4.5L14 7l-4.5 1.5L8 13l-1.5-4.5L2 7l4.5-1.5L8 1z" />
    </svg>
  );
}

export function PachisiStatusStrip({
  snapshot,
  currentUserId,
  myTurn,
  canRoll,
  canMove,
  movableCount,
  isGameOver,
  actionBusy = false,
  lastDie,
  myLastDie,
  lastRollerId,
  isLastRollNoMoves = false,
  finishedCounts,
  onPassTurn,
  movingPartner = false,
}: PachisiStatusStripProps) {
  const { t } = useTranslation();

  const seatOf = (pid: string): number => snapshot.seats[pid] ?? 0;
  const partnerId = partnerOf(snapshot, currentUserId);
  const isExtraRoll = myTurn && canRoll && snapshot.consecutiveSixes > 0;
  const displayLastDie = isExtraRoll
    ? 6
    : (myLastDie ?? lastDie ?? snapshot.die ?? snapshot.lastDie ?? null);

  return (
    <div className="flex w-full flex-row flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md shrink-0">
      <div className="flex flex-wrap items-center gap-2">
        {snapshot.playerOrder.map((pid) => {
          const seat = seatOf(pid);
          const finished = finishedCounts.get(pid) ?? 0;
          const total = snapshot.tokens[pid]?.length ?? 4;
          const isMe = pid === currentUserId;
          const team = teamOfPlayer(snapshot, pid);
          return (
            <span
              key={`score-${pid}`}
              className={`pachisi-score-pill-seat-${seat} flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                isMe ? 'ring-1 ring-white/60' : ''
              }`}
            >
              {team !== null && (
                <span
                  className="rounded px-1 text-[9px] font-black leading-4 text-white"
                  style={{ backgroundColor: TEAM_ACCENTS[team].solid }}
                  data-testid={`pachisi-team-chip-${pid}`}
                >
                  {t('games.pachisi_v1.game.team.label', { n: team + 1 })}
                </span>
              )}
              <PachisiTokenView
                seat={seat}
                isPartner={pid === partnerId}
                className="h-3.5 w-3.5 shrink-0 shadow-sm"
              />
              <HomeIcon className="h-3 w-3 opacity-70" />
              {finished}/{total}
              {pid === partnerId && (
                <span className="text-[10px] font-semibold opacity-80">
                  {t('games.pachisi_v1.game.team.partner')}
                </span>
              )}
            </span>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {movingPartner && myTurn && !isGameOver && (
          <span
            className="flex items-center gap-1 rounded-md bg-sky-500/20 px-2 py-0.5 text-[11px] font-bold text-sky-200 ring-1 ring-sky-400/40"
            data-testid="pachisi-moving-partner-badge"
          >
            {t('games.pachisi_v1.game.team.movePartner')}
          </span>
        )}

        {isExtraRoll && (
          <span
            className="flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/40"
            data-testid="pachisi-extra-roll-badge"
          >
            <SparkleIcon className="h-3 w-3" />
            {t('games.pachisi_v1.game.extraRoll')}
          </span>
        )}

        {canMove && movableCount === 0 && (
          <div
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/60 px-2 py-0.5 text-[11px] font-bold text-amber-300 shadow-md"
            data-testid="pachisi-no-moves"
          >
            {displayLastDie != null && (
              <span className="flex items-center gap-1 rounded bg-amber-500/20 px-1 py-0.2 text-amber-200">
                <span>🎲</span>
                <span className="font-black text-amber-100">
                  {displayLastDie}
                </span>
              </span>
            )}
            <span>
              {displayLastDie != null
                ? t('games.pachisi_v1.game.noLegalMovesWithRoll', {
                    value: displayLastDie,
                  })
                : t('games.pachisi_v1.game.noLegalMoves')}
            </span>
            {onPassTurn && (
              <button
                aria-label={t('games.pachisi_v1.game.passTurn')}
                className="relative cursor-pointer overflow-hidden rounded border border-amber-500/40 bg-amber-950/80 px-2 py-0.5 text-[10px] font-semibold text-amber-300 motion-safe:transition-colors hover:bg-amber-900/60 active:scale-95 disabled:opacity-50"
                data-testid="pachisi-pass-button"
                disabled={actionBusy}
                onClick={onPassTurn}
                type="button"
              >
                <span
                  className="pachisi-auto-pass-timer pointer-events-none absolute inset-0 bg-amber-400/20"
                  onAnimationEnd={onPassTurn}
                />
                <span className="relative z-10">
                  {t('games.pachisi_v1.game.passTurn')}
                </span>
              </button>
            )}
          </div>
        )}

        {!myTurn &&
          !isGameOver &&
          isLastRollNoMoves &&
          displayLastDie != null && (
            <div
              className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-950/40 px-2 py-0.5 text-[11px] font-bold text-amber-300 shadow-sm"
              data-testid="pachisi-no-moves-banner"
            >
              <span className="rounded bg-amber-500/20 px-1 font-black text-amber-200">
                🎲 {displayLastDie}
              </span>
              <span>
                {lastRollerId === currentUserId
                  ? t('games.pachisi_v1.game.noLegalMovesTurnPassed', {
                      value: displayLastDie,
                    })
                  : t('games.pachisi_v1.game.opponentRolledNoMoves', {
                      value: displayLastDie,
                    })}
              </span>
            </div>
          )}

        {displayLastDie != null && !isGameOver && (
          <span
            className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-bold text-white/90 shadow-sm"
            data-testid="pachisi-status-last-roll"
          >
            <span className="text-[10px] text-emerald-400">🎲</span>
            <span className="font-black text-emerald-300">
              {displayLastDie}
            </span>
            <span className="text-white/80">
              {t('games.pachisi_v1.game.lastRoll', { value: displayLastDie })}
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
