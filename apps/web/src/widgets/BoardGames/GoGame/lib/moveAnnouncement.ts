import { useEffect, useMemo, useRef, useState } from 'react';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import type { Cell, GoClientState } from '../types';

/** Go column letters skip "I" so it cannot be mistaken for "J" or "1". */
export const GO_COLUMN_LABELS = 'ABCDEFGHJKLMNOPQRSTUVWXYZ';

export function goCellName(row: number, col: number, size: number): string {
  return `${GO_COLUMN_LABELS[col] ?? col + 1}${size - row}`;
}

export interface GoMoveDiff {
  row: number;
  col: number;
  color: 'black' | 'white';
  captured: number;
}

/**
 * Finds the stone placed between two boards and how many stones vanished
 * (captures). Null unless exactly one stone appeared.
 */
export function diffGoMove(prev: Cell[][], next: Cell[][]): GoMoveDiff | null {
  let placed: Omit<GoMoveDiff, 'captured'> | null = null;
  let removed = 0;
  for (let row = 0; row < next.length; row++) {
    for (let col = 0; col < next[row].length; col++) {
      const before = prev[row]?.[col] ?? null;
      const after = next[row][col];
      if (!before && after) {
        if (placed) return null;
        placed = { row, col, color: after };
      } else if (before && !after) {
        removed++;
      }
    }
  }
  return placed ? { ...placed, captured: removed } : null;
}

type TranslateFn = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;

/** Sentence for the newest stone ("Bot 1 played black at D4"); silent on mount. */
export function useGoMoveAnnouncement(
  snapshot: GoClientState | null,
  resolveName: (id: string) => string,
  t: TranslateFn,
): string {
  const prev = useRef<Cell[][] | null>(null);
  const [text, setText] = useState('');
  useEffect(() => {
    if (!snapshot) return;
    const before = prev.current;
    prev.current = snapshot.board;
    if (!before || before === snapshot.board) return;
    const move = diffGoMove(before, snapshot.board);
    if (!move) return;
    const player = snapshot.players.find((p) => p.color === move.color);
    setText(
      t(
        move.captured > 0
          ? 'games.go_v1.a11y.movePlayedCapture'
          : 'games.go_v1.a11y.movePlayed',
        {
          player: player ? resolveName(player.playerId) : '',
          color: t(`games.go_v1.a11y.${move.color}Name` as TranslationKey),
          cell: goCellName(move.row, move.col, snapshot.boardSize),
          count: move.captured,
        },
      ),
    );
  }, [snapshot, resolveName, t]);
  return text;
}

/** Move sentence plus turn or result, e.g. "Bot 1 played white at D4. Your turn". */
export function useGoA11yAnnouncement({
  snapshot,
  isGameOver,
  myTurn,
  result,
  resolveName,
  t,
}: {
  snapshot: GoClientState | null;
  isGameOver: boolean;
  myTurn: boolean;
  result: string | null | undefined;
  resolveName: (id: string) => string;
  t: TranslateFn;
}): string | undefined {
  const move = useGoMoveAnnouncement(snapshot, resolveName, t);
  return useMemo(() => {
    if (!snapshot) return undefined;
    let status: string;
    if (isGameOver) {
      const key =
        result === 'won' ? 'won' : result === 'lost' ? 'lost' : 'draw';
      status = t(`games.go_v1.gameOver.${key}` as TranslationKey);
    } else {
      status = t(
        myTurn ? 'games.go_v1.status.yourTurn' : 'games.go_v1.status.waiting',
      );
    }
    return move ? `${move}. ${status}` : status;
  }, [snapshot, isGameOver, myTurn, result, move, t]);
}
