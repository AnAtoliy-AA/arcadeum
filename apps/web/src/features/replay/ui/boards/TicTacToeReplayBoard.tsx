'use client';

import { cx } from '@arcadeum/ui/utils/cx';
import type { TicTacToeSnapshot } from '@arcadeum/games-core/replay/index';
import { gridLabel } from '../../lib/cellLabels';

interface Props {
  snapshot: TicTacToeSnapshot;
  previous: TicTacToeSnapshot | null;
}

const SYMBOL_COLORS = [
  'text-[var(--primaryFg)]',
  'text-[var(--primaryFg)]',
  'text-[var(--successFg)]',
  'text-[var(--warningFg)]',
];
const FALLBACK_ORDER = ['X', 'O', '△', '□', '◇', '☆'];

export function TicTacToeReplayBoard({ snapshot, previous }: Props) {
  const size = snapshot.board.length;
  const cols = snapshot.board[0]?.length ?? size;
  const win = new Set((snapshot.winLine ?? []).map((c) => `${c.row}:${c.col}`));
  const sameShape =
    previous?.board.length === size && previous.board[0]?.length === cols;

  return (
    <div
      role="grid"
      aria-label="Tic-Tac-Toe"
      data-testid="replay-board-tic-tac-toe"
      className="grid w-full max-w-[22rem] gap-1.5 sm:gap-2"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {snapshot.board.map((row, r) =>
        row.map((symbol, c) => {
          const isNew =
            symbol !== null && sameShape && previous?.board[r]?.[c] === null;
          const colorIndex = symbol ? FALLBACK_ORDER.indexOf(symbol) : -1;
          return (
            <div
              key={`${r}-${c}`}
              role="gridcell"
              aria-label={`${gridLabel(r, c)} ${symbol ?? ''}`.trim()}
              data-cell={gridLabel(r, c)}
              data-symbol={symbol ?? ''}
              className={cx(
                'flex aspect-square items-center justify-center rounded-xl border text-[clamp(1.5rem,7vw,2.75rem)] font-black leading-none',
                'border-[var(--glassBorder)] bg-[var(--backgroundHover)] transition-colors duration-200 motion-reduce:transition-none',
                win.has(`${r}:${c}`) &&
                  'border-[var(--success)] bg-[color-mix(in_srgb,var(--success)_18%,transparent)]',
                isNew && 'ring-2 ring-[var(--primary)] ring-offset-0',
                SYMBOL_COLORS[colorIndex % SYMBOL_COLORS.length] ??
                  'text-[var(--color)]',
              )}
            >
              {symbol}
            </div>
          );
        }),
      )}
    </div>
  );
}
