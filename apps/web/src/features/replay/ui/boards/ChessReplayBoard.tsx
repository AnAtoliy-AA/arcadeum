'use client';

import { Checkerboard, type CheckerboardCellInfo } from '@arcadeum/ui';
import { cx } from '@arcadeum/ui/utils/cx';
import type {
  CheckersSnapshot,
  ChessSnapshot,
} from '@arcadeum/games-core/replay/index';
import { ChessPieceIcon } from '@/widgets/BoardGames/ChessGame/ui/ChessPieceIcon';
import type { PieceType } from '@arcadeum/games-core/games/chess/chess.constants';
import { squareLabel } from '../../lib/cellLabels';

const PIECES: Record<string, PieceType> = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
};

function Square({
  info,
  highlighted,
  check,
  children,
  label,
}: {
  info: CheckerboardCellInfo;
  highlighted: boolean;
  check?: boolean;
  children?: React.ReactNode;
  label: string;
}) {
  return (
    <div
      role="gridcell"
      aria-label={label}
      className={cx(
        'relative flex flex-1 items-center justify-center',
        info.isDark
          ? 'bg-[var(--chess-dark-square,#7c9a5e)]'
          : 'bg-[var(--chess-light-square,#eeeed2)]',
        highlighted &&
          'after:absolute after:inset-0 after:bg-[rgba(250,204,21,0.38)] after:content-[""]',
        check && 'ring-2 ring-inset ring-[var(--danger)]',
      )}
    >
      <span className="relative z-10 flex h-[86%] w-[86%] items-center justify-center">
        {children}
      </span>
    </div>
  );
}

export function ChessReplayBoard({ snapshot }: { snapshot: ChessSnapshot }) {
  const last = snapshot.lastMove;
  const isLast = (r: number, c: number) =>
    !!last &&
    ((last.from.row === r && last.from.col === c) ||
      (last.to.row === r && last.to.col === c));
  const sideToMoveKing =
    snapshot.check && last
      ? snapshot.rows[last.to.row]?.[last.to.col] ===
        snapshot.rows[last.to.row]?.[last.to.col]?.toUpperCase()
        ? 'k'
        : 'K'
      : null;

  return (
    <Checkerboard
      ariaLabel="Chess"
      dataTestId="replay-board-chess"
      className="max-w-[min(100%,32rem)]"
      renderCell={(info) => {
        const ch = snapshot.rows[info.row]?.[info.col] ?? '.';
        const type = PIECES[ch.toLowerCase()];
        return (
          <Square
            key={`${info.row}-${info.col}`}
            info={info}
            highlighted={isLast(info.row, info.col)}
            check={ch === sideToMoveKing}
            label={squareLabel(info.row, info.col)}
          >
            {type && (
              <ChessPieceIcon
                piece={{
                  type,
                  color: ch === ch.toUpperCase() ? 'white' : 'black',
                }}
              />
            )}
          </Square>
        );
      }}
    />
  );
}

const CHECKER_COLORS: Record<string, string> = {
  red: 'bg-[#dc2626] border-[#7f1d1d]',
  white: 'bg-[#f8fafc] border-[#94a3b8]',
  black: 'bg-[#1f2937] border-[#9ca3af]',
};

export function CheckersReplayBoard({
  snapshot,
  previous,
}: {
  snapshot: CheckersSnapshot;
  previous: CheckersSnapshot | null;
}) {
  const size = snapshot.rows.length;
  const colorFor = (ch: string) => {
    const index = ch.toLowerCase() === 'a' ? 0 : 1;
    const name = snapshot.colors[index] ?? (index === 0 ? 'red' : 'black');
    return CHECKER_COLORS[name] ?? CHECKER_COLORS.black;
  };
  return (
    <Checkerboard
      rows={size}
      cols={size}
      ariaLabel="Checkers"
      dataTestId="replay-board-checkers"
      className="max-w-[min(100%,32rem)]"
      renderCell={(info) => {
        const ch = snapshot.rows[info.row]?.[info.col] ?? '.';
        const before = previous?.rows[info.row]?.[info.col] ?? ch;
        return (
          <Square
            key={`${info.row}-${info.col}`}
            info={info}
            highlighted={before !== ch}
            label={squareLabel(info.row, info.col, size)}
          >
            {ch !== '.' && (
              <span
                className={cx(
                  'flex h-[78%] w-[78%] items-center justify-center rounded-full border-4 text-[clamp(0.6rem,2.4vw,1rem)] shadow-md',
                  colorFor(ch),
                  ch === ch.toUpperCase() ? 'text-[#facc15]' : '',
                )}
              >
                {ch === ch.toUpperCase() ? '★' : ''}
              </span>
            )}
          </Square>
        );
      }}
    />
  );
}
