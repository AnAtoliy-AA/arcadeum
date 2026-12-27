import { useEffect, useRef, useState } from 'react';
import type { CellValue, TicTacToePlayer } from '../types';
import { cellName, findPlacedMark, markFor } from '../lib/moveAnnouncement';

interface Options {
  board?: CellValue[][];
  origin?: { row: number; col: number };
  players?: TicTacToePlayer[];
  resolveName: (id?: string | null) => string;
  t: (
    key: 'games.tic_tac_toe_v1.a11y.movePlayed',
    vars: Record<string, string | number>,
  ) => string;
}

/**
 * Returns a localized sentence describing the latest move ("Bot played O on
 * B2") for the screen-reader live region. Empty until the first move seen
 * after mount, so joining a game in progress stays silent.
 */
export function useTicTacToeMoveAnnouncement({
  board,
  origin,
  players,
  resolveName,
  t,
}: Options): string {
  const prev = useRef<{
    board: CellValue[][];
    origin: { row: number; col: number };
  } | null>(null);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!board) return;
    const nextView = { board, origin: origin ?? { row: 0, col: 0 } };
    const placed = findPlacedMark(prev.current, nextView);
    prev.current = nextView;
    if (!placed || !players) return;
    const mark = markFor(placed.owner, players);
    const name = resolveName(placed.owner);
    // In team mode the owner is a team id: fall back to the mark only.
    setText(
      t('games.tic_tac_toe_v1.a11y.movePlayed', {
        name: name || placed.owner,
        mark: mark ?? '',
        cell: cellName(placed.row, placed.col),
      }),
    );
  }, [board, origin, players, resolveName, t]);

  return text;
}
