'use client';

import { cx } from '@arcadeum/ui/utils/cx';
import type { TowerDefenseSnapshot } from '@arcadeum/games-core/replay/index';
import { MAX_TOWER_LEVEL } from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import {
  isPathCell,
  PATH,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.map';
import { TOWER_GLYPH } from '@/widgets/StrategyGames/TowerDefenseGame/lib/constants';
import type { TowerType } from '@/widgets/StrategyGames/TowerDefenseGame/types';

export interface TowerDefenseLabels {
  player: (id: string) => string;
  wave: (wave: number, total: number) => string;
  base: string;
  gold: string;
  kills: string;
  tower: (type: string) => string;
  tile: (x: number, y: number) => string;
  towerAt: (type: string, level: number, x: number, y: number) => string;
  path: (x: number, y: number) => string;
  board: string;
  outcome: (result: 'victory' | 'defeat') => string;
}

const SEAT_COLORS = ['#38bdf8', '#f472b6', '#a3e635', '#fb923c'];
const START = PATH[0];
const END = PATH[PATH.length - 1];

function glyph(type: string): string {
  return TOWER_GLYPH[type as TowerType] ?? '🗼';
}

export function TowerDefenseReplayBoard({
  snapshot,
  labels,
}: {
  snapshot: TowerDefenseSnapshot;
  labels: TowerDefenseLabels;
}) {
  const { width, height } = snapshot;
  const byCell = new Map(snapshot.towers.map((t) => [`${t.x},${t.y}`, t]));
  const seat = new Map(
    snapshot.players.map((p, i) => [p.playerId, SEAT_COLORS[i % 4]]),
  );
  const healthPct =
    snapshot.maxBaseHealth > 0
      ? Math.max(0, (snapshot.baseHealth / snapshot.maxBaseHealth) * 100)
      : 0;

  const rows = [];
  for (let y = 0; y < height; y++) {
    const cells = [];
    for (let x = 0; x < width; x++) {
      const tower = byCell.get(`${x},${y}`);
      const onPath = isPathCell(x, y);
      cells.push(
        <div
          key={x}
          role="gridcell"
          aria-label={
            tower
              ? labels.towerAt(tower.type, tower.level, x, y)
              : onPath
                ? labels.path(x, y)
                : labels.tile(x, y)
          }
          data-testid={tower ? `replay-td-tower-${x}-${y}` : undefined}
          data-tower={tower?.type}
          className={cx(
            'relative flex aspect-square items-center justify-center text-[clamp(14px,4.4vw,26px)] leading-none',
            onPath
              ? 'bg-[var(--warningBg,#a16207)]/40'
              : (x + y) % 2 === 0
                ? 'bg-[var(--successBg,#166534)]/25'
                : 'bg-[var(--successBg,#166534)]/15',
          )}
          style={
            tower
              ? { boxShadow: `inset 0 0 0 2px ${seat.get(tower.ownerId)}` }
              : undefined
          }
        >
          <span aria-hidden="true">
            {tower
              ? glyph(tower.type)
              : x === START.x && y === START.y
                ? '🚪'
                : x === END.x && y === END.y
                  ? '🏰'
                  : null}
          </span>
          {tower ? (
            <span
              aria-hidden="true"
              className="absolute bottom-[2px] text-[8px] text-[var(--warning,#facc15)]"
            >
              {'●'.repeat(Math.min(tower.level, MAX_TOWER_LEVEL))}
            </span>
          ) : null}
        </div>,
      );
    }
    rows.push(
      <div
        key={y}
        role="row"
        className="grid"
        style={{ gridTemplateColumns: `repeat(${width}, 1fr)` }}
      >
        {cells}
      </div>,
    );
  }

  return (
    <div
      data-testid="replay-board-tower-defense"
      className="flex w-full max-w-[40rem] flex-col gap-3"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[var(--color)]">
        <span className="font-semibold" data-testid="replay-td-wave">
          {labels.wave(
            Math.min(snapshot.wave, snapshot.totalWaves),
            snapshot.totalWaves,
          )}
        </span>
        <span className="flex min-w-[8rem] flex-1 items-center gap-2">
          <span className="text-[var(--textSecondary)]">{labels.base}</span>
          <span
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={snapshot.maxBaseHealth}
            aria-valuenow={snapshot.baseHealth}
            aria-label={labels.base}
            className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--glassBg)]"
          >
            <span
              className="block h-full rounded-full bg-[var(--success,#22c55e)]"
              style={{ width: `${healthPct}%` }}
            />
          </span>
          <span className="tabular-nums" data-testid="replay-td-base">
            {snapshot.baseHealth}/{snapshot.maxBaseHealth}
          </span>
        </span>
        {snapshot.result ? (
          <span className="rounded-md bg-[var(--glassBg)] px-2 py-0.5 font-semibold">
            {labels.outcome(snapshot.result)}
          </span>
        ) : null}
      </div>

      <div
        role="grid"
        aria-label={labels.board}
        className="overflow-hidden rounded-xl border border-[var(--glassBorder)]"
      >
        {rows}
      </div>

      <ul className="grid gap-2 sm:grid-cols-2">
        {snapshot.players.map((p) => (
          <li
            key={p.playerId}
            data-player={p.playerId}
            className={cx(
              'flex items-center gap-3 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-3 py-2 text-[13px]',
              !p.alive && 'opacity-55',
            )}
          >
            <span
              aria-hidden="true"
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ background: seat.get(p.playerId) }}
            />
            <span className="min-w-0 flex-1 truncate font-semibold text-[var(--color)]">
              {labels.player(p.playerId)}
            </span>
            <span className="tabular-nums text-[var(--textSecondary)]">
              {labels.gold} {p.gold}
            </span>
            <span className="tabular-nums text-[var(--textSecondary)]">
              {labels.kills} {p.kills}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
