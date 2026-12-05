'use client';

import { cx } from '@arcadeum/ui/utils/cx';
import type {
  TablePlayerSnapshot,
  TableSnapshot,
} from '@arcadeum/games-core/replay/index';

type StatKey = 'cards' | 'score' | 'chips' | 'bet' | 'tricks' | 'bid';
const STATS: StatKey[] = ['cards', 'score', 'chips', 'bet', 'tricks', 'bid'];

export interface TableLabels {
  player: (id: string) => string;
  stat: (
    key: StatKey | 'deck' | 'discard' | 'pot' | 'out' | 'tableCards',
  ) => string;
}

const SUITS: Record<string, { symbol: string; red: boolean }> = {
  S: { symbol: '♠', red: false },
  C: { symbol: '♣', red: false },
  H: { symbol: '♥', red: true },
  D: { symbol: '♦', red: true },
};
const CASCADE: Record<string, string> = {
  R: '#ef4444',
  Y: '#eab308',
  G: '#22c55e',
  B: '#3b82f6',
  W: '#a855f7',
};

function Card({ label }: { label: string }) {
  const playing = /^(10|[2-9JQKA])([SHDC])$/.exec(label);
  if (playing) {
    const suit = SUITS[playing[2]];
    return (
      <span
        className={cx(
          'flex h-14 w-10 flex-col items-center justify-center rounded-md border border-[#cbd5e1] bg-[#ffffff] text-[15px] font-bold shadow',
          suit.red ? 'text-[#dc2626]' : 'text-[#0f172a]',
        )}
      >
        {playing[1]}
        <span aria-hidden>{suit.symbol}</span>
      </span>
    );
  }
  const [color, face] = label.split(':');
  return (
    <span
      className="flex h-14 w-10 items-center justify-center rounded-md border-2 border-[#ffffff] text-[11px] font-black text-white shadow"
      style={{ background: CASCADE[color] ?? '#64748b' }}
    >
      {face?.replace(/_/g, ' ').slice(0, 6) ?? label}
    </span>
  );
}

function Stat({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="flex flex-col">
      <dt className="text-[11px] uppercase tracking-wide text-[var(--textSecondary)]">
        {label}
      </dt>
      <dd className="text-[15px] font-semibold tabular-nums text-[var(--color)]">
        {value ?? '-'}
      </dd>
    </div>
  );
}

function PlayerSeat({
  p,
  labels,
}: {
  p: TablePlayerSnapshot;
  labels: TableLabels;
}) {
  const stats = STATS.filter((k) => p[k] !== undefined);
  return (
    <div
      data-player={p.playerId}
      className={cx(
        'flex flex-col gap-2 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-3',
        p.out && 'opacity-55',
      )}
    >
      <div className="flex items-center gap-2">
        <span className="truncate text-[13px] font-semibold text-[var(--color)]">
          {labels.player(p.playerId)}
        </span>
        {p.out && (
          <span className="ml-auto rounded-md bg-[var(--glassBg)] px-1.5 py-0.5 text-[11px] text-[var(--textSecondary)]">
            {labels.stat('out')}
          </span>
        )}
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {stats.map((k) => (
          <Stat key={k} label={labels.stat(k)} value={p[k] ?? null} />
        ))}
      </dl>
    </div>
  );
}

export function TableReplayBoard({
  snapshot,
  labels,
}: {
  snapshot: TableSnapshot;
  labels: TableLabels;
}) {
  const piles = (['deck', 'discard', 'pot'] as const).filter(
    (k) => snapshot[k] !== undefined,
  );
  return (
    <div
      data-testid="replay-board-table"
      className="flex w-full flex-col gap-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {snapshot.players.map((p) => (
          <PlayerSeat key={p.playerId} p={p} labels={labels} />
        ))}
      </div>
      {(piles.length > 0 || snapshot.cards.length > 0) && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-[var(--glassBorder)] p-3">
          {piles.length > 0 && (
            <dl className="flex gap-4">
              {piles.map((k) => (
                <Stat
                  key={k}
                  label={labels.stat(k)}
                  value={snapshot[k] ?? null}
                />
              ))}
            </dl>
          )}
          {snapshot.cards.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-[11px] uppercase tracking-wide text-[var(--textSecondary)]">
                {labels.stat('tableCards')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {snapshot.cards.map((c, i) => (
                  <Card key={`${c}-${i}`} label={c} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
