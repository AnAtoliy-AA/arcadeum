import { useEffect, useMemo, useRef, useState } from 'react';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import type { Board, BoardPosition, CheckersClientState } from '../types';

export interface CheckersMoveDiff {
  playerId: string;
  from: BoardPosition;
  to: BoardPosition;
  captured: number;
}

/**
 * Infers the move between two boards: one square gains a piece (the target),
 * the mover loses exactly one piece elsewhere (the origin; own pieces are never
 * captured), and every vanished piece of the other side is a capture. Returns
 * null when the change does not look like exactly one move.
 */
export function diffCheckersMove(
  prev: Board,
  next: Board,
): CheckersMoveDiff | null {
  const vacated: { pos: BoardPosition; playerId: string }[] = [];
  const filled: { pos: BoardPosition; playerId: string }[] = [];
  prev.forEach((r, row) =>
    r.forEach((p, col) => {
      const n = next[row]?.[col] ?? null;
      if (p && !n) vacated.push({ pos: { row, col }, playerId: p.playerId });
      else if (!p && n)
        filled.push({ pos: { row, col }, playerId: n.playerId });
    }),
  );
  if (filled.length !== 1) return null;
  const to = filled[0];
  const origins = vacated.filter((v) => v.playerId === to.playerId);
  if (origins.length !== 1) return null;
  return {
    playerId: to.playerId,
    from: origins[0].pos,
    to: to.pos,
    captured: vacated.length - 1,
  };
}

/** Algebraic square name used by the cell labels ("c3"). */
export function checkersSquareName(row: number, col: number, size: number) {
  return `${String.fromCharCode(97 + col)}${size - row}`;
}

type TranslateFn = (
  key: TranslationKey,
  params: Record<string, string | number>,
) => string;

/**
 * Sentence for the live region describing the newest move ("Bot 1 moved c3 to
 * d4"). Silent on first render so joining a game in progress says nothing.
 */
export function useCheckersMoveAnnouncement(
  board: Board | undefined,
  resolveName: (id: string) => string,
  t: TranslateFn,
): string {
  const prev = useRef<Board | null>(null);
  const [text, setText] = useState('');
  useEffect(() => {
    if (!board) return;
    const before = prev.current;
    prev.current = board;
    if (!before || before === board) return;
    const move = diffCheckersMove(before, board);
    if (!move) return;
    const size = board.length;
    setText(
      t(
        move.captured > 0
          ? 'games.checkers_v1.boardA11y.movePlayedCapture'
          : 'games.checkers_v1.boardA11y.movePlayed',
        {
          player: resolveName(move.playerId),
          from: checkersSquareName(move.from.row, move.from.col, size),
          to: checkersSquareName(move.to.row, move.to.col, size),
          count: move.captured,
        },
      ),
    );
  }, [board, resolveName, t]);
  return text;
}

/** Move sentence plus turn or result, e.g. "Bot 1 moved c3 to d4. Your turn". */
export function useCheckersA11yAnnouncement({
  snapshot,
  isGameOver,
  myTurn,
  won,
  resolveName,
  t,
}: {
  snapshot: CheckersClientState | null;
  isGameOver: boolean;
  myTurn: boolean;
  won: boolean;
  resolveName: (id: string) => string;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}): string | undefined {
  const lastMove = useCheckersMoveAnnouncement(snapshot?.board, resolveName, t);
  return useMemo(() => {
    if (!snapshot) return undefined;
    let status: string;
    if (isGameOver) {
      status = snapshot.isDraw
        ? t('games.checkers_v1.gameOver.draw')
        : t(`games.checkers_v1.gameOver.${won ? 'won' : 'lost'}`);
    } else {
      status = t(
        myTurn
          ? 'games.checkers_v1.status.yourTurn'
          : 'games.checkers_v1.status.waiting',
      );
    }
    return lastMove ? `${lastMove}. ${status}` : status;
  }, [snapshot, isGameOver, myTurn, won, lastMove, t]);
}
