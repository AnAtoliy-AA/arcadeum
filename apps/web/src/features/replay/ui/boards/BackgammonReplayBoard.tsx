'use client';

import { cx } from '@arcadeum/ui/utils/cx';
import type { BackgammonSnapshot } from '@arcadeum/games-core/replay/index';

const CHECKER = [
  'bg-[#f8fafc] border-[#94a3b8]',
  'bg-[#7f1d1d] border-[#fca5a5]',
];
const MAX_STACK = 5;

function Point({
  owner,
  count,
  index,
  top,
}: {
  owner: number;
  count: number;
  index: number;
  top: boolean;
}) {
  const shown = Math.min(count, MAX_STACK);
  return (
    <div
      data-point={index + 1}
      data-count={count}
      className={cx(
        'relative flex min-w-0 flex-1 flex-col items-center gap-[2px] px-[1px]',
        top ? 'justify-start' : 'justify-end',
      )}
    >
      <span
        aria-hidden
        className={cx(
          'absolute inset-x-[10%] h-[85%] opacity-60',
          top ? 'top-0' : 'bottom-0',
          index % 2 === 0 ? 'bg-[var(--primary)]' : 'bg-[var(--neutral)]',
        )}
        style={{
          clipPath: top
            ? 'polygon(0 0, 100% 0, 50% 100%)'
            : 'polygon(50% 0, 100% 100%, 0 100%)',
        }}
      />
      {owner >= 0 &&
        Array.from({ length: shown }, (_, i) => (
          <span
            key={i}
            className={cx(
              'relative z-10 flex aspect-square w-full max-w-[1.6rem] items-center justify-center rounded-full border-2 text-[10px] font-bold text-[#0f172a]',
              CHECKER[owner] ?? CHECKER[0],
              owner === 1 && 'text-white',
            )}
          >
            {i === shown - 1 && count > MAX_STACK ? count : ''}
          </span>
        ))}
    </div>
  );
}

export function BackgammonReplayBoard({
  snapshot,
  labels,
}: {
  snapshot: BackgammonSnapshot;
  labels: { bar: string; off: string; player: (id: string) => string };
}) {
  // Points 13..24 run along the top (left to right), 12..1 along the bottom.
  const top = snapshot.points.slice(12, 24);
  const bottom = snapshot.points.slice(0, 12).reverse();
  return (
    <div
      data-testid="replay-board-backgammon"
      className="flex w-full max-w-[40rem] flex-col gap-3"
    >
      <div className="flex aspect-[16/10] w-full flex-col justify-between rounded-xl border border-[var(--glassBorder)] bg-[color-mix(in_srgb,var(--warning)_12%,var(--background))] p-2">
        <div className="flex h-[46%]">
          {top.map((p, i) => (
            <Point key={i} index={12 + i} owner={p.owner} count={p.count} top />
          ))}
        </div>
        <div className="flex h-[46%]">
          {bottom.map((p, i) => (
            <Point
              key={i}
              index={11 - i}
              owner={p.owner}
              count={p.count}
              top={false}
            />
          ))}
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-[12px] text-[var(--textSecondary)]">
        {snapshot.playerIds.map((id, i) => (
          <div
            key={id}
            className="flex items-center gap-2 rounded-lg bg-[var(--backgroundHover)] px-3 py-2"
          >
            <span
              aria-hidden
              className={cx('h-3 w-3 rounded-full border-2', CHECKER[i])}
            />
            <dt className="truncate font-semibold text-[var(--color)]">
              {labels.player(id)}
            </dt>
            <dd className="ml-auto whitespace-nowrap">
              {labels.bar} {snapshot.bar[i] ?? 0} · {labels.off}{' '}
              {snapshot.off[i] ?? 0}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
