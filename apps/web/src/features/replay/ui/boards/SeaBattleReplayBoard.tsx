'use client';

import { cx } from '@arcadeum/ui/utils/cx';
import type { SeaBattleSnapshot } from '@arcadeum/games-core/replay/index';
import { gridLabel } from '../../lib/cellLabels';

const CELL_CLASS: Record<string, string> = {
  '0': 'bg-[color-mix(in_srgb,var(--info)_14%,transparent)]',
  '1': 'bg-[color-mix(in_srgb,var(--neutral)_45%,transparent)]',
  '2': 'bg-[var(--danger)] text-white',
  '3': 'bg-[color-mix(in_srgb,var(--info)_14%,transparent)] text-[var(--textSecondary)]',
  '4': 'bg-[color-mix(in_srgb,var(--danger)_55%,#000000)] text-white',
};

const CELL_MARK: Record<string, string> = { '2': '✕', '3': '•', '4': '✕' };

export function SeaBattleReplayBoard({
  snapshot,
  fleetLabel,
}: {
  snapshot: SeaBattleSnapshot;
  fleetLabel: (playerId: string) => string;
}) {
  const shot = snapshot.lastShot;
  return (
    <div
      data-testid="replay-board-sea-battle"
      className="grid w-full gap-4 sm:grid-cols-2"
    >
      {snapshot.boards.map((board) => {
        const size = board.rows[0]?.length ?? 10;
        return (
          <figure key={board.playerId} className="flex min-w-0 flex-col gap-2">
            <figcaption className="truncate text-[13px] font-semibold text-[var(--color)]">
              {fleetLabel(board.playerId)}
            </figcaption>
            <div
              role="grid"
              aria-label={fleetLabel(board.playerId)}
              className="grid gap-[2px] rounded-lg border border-[var(--glassBorder)] p-1"
              style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
            >
              {board.rows.map((row, r) =>
                row.split('').map((v, c) => {
                  const isShot =
                    shot?.targetId === board.playerId &&
                    shot.row === r &&
                    shot.col === c;
                  return (
                    <div
                      key={`${r}-${c}`}
                      role="gridcell"
                      aria-label={gridLabel(r, c)}
                      data-state={v}
                      className={cx(
                        'flex aspect-square items-center justify-center rounded-[3px] text-[clamp(0.5rem,1.6vw,0.8rem)] font-bold',
                        CELL_CLASS[v] ?? CELL_CLASS['0'],
                        isShot && 'ring-2 ring-[var(--warning)]',
                      )}
                    >
                      {CELL_MARK[v] ?? ''}
                    </div>
                  );
                }),
              )}
            </div>
          </figure>
        );
      })}
    </div>
  );
}
