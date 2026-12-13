'use client';

import type { RaceSnapshot } from '@arcadeum/games-core/replay/index';

const COLOR_HEX: Record<string, string> = {
  red: '#ef4444',
  green: '#22c55e',
  yellow: '#eab308',
  blue: '#3b82f6',
};
const FALLBACK = ['#38bdf8', '#f472b6', '#a3e635', '#fb923c'];

interface RaceLabels {
  player: (id: string) => string;
  finish: string;
  yard: string;
  home: string;
  die: (value: number) => string;
}

export function RaceReplayBoard({
  snapshot,
  labels,
}: {
  snapshot: RaceSnapshot;
  labels: RaceLabels;
}) {
  return (
    <div
      data-testid="replay-board-race"
      className="flex w-full max-w-[40rem] flex-col gap-3"
    >
      {snapshot.players.map((player, i) => {
        const color =
          (player.color && COLOR_HEX[player.color]) ??
          FALLBACK[i % FALLBACK.length];
        const home = player.tokens.filter((t) => t >= snapshot.length).length;
        return (
          <div
            key={player.playerId}
            data-player={player.playerId}
            className="flex flex-col gap-2 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-3"
          >
            <div className="flex items-center gap-2 text-[13px]">
              <span
                aria-hidden
                className="h-3 w-3 rounded-full"
                style={{ background: color }}
              />
              <span className="truncate font-semibold text-[var(--color)]">
                {labels.player(player.playerId)}
              </span>
              {player.tokens.length > 1 && (
                <span className="ml-auto text-[var(--textSecondary)]">
                  {labels.home} {home}/{player.tokens.length}
                </span>
              )}
            </div>
            <div
              className="relative h-6 rounded-full bg-[var(--glassBg)]"
              aria-hidden
            >
              <span className="absolute inset-y-0 right-0 w-1 rounded-r-full bg-[var(--success)]" />
              {player.tokens.map((progress, t) => {
                const ratio = Math.max(
                  0,
                  Math.min(1, progress / snapshot.length),
                );
                return (
                  <span
                    key={t}
                    data-progress={progress}
                    className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--background)] transition-[left] duration-300 motion-reduce:transition-none"
                    style={{
                      left: `calc(${ratio * 100}% * 0.94 + 3%)`,
                      background: color,
                      opacity: progress < 0 ? 0.45 : 1,
                    }}
                  />
                );
              })}
            </div>
            <ul className="flex list-none flex-wrap gap-1.5 p-0 text-[11px] text-[var(--textSecondary)]">
              {player.tokens.map((progress, t) => (
                <li
                  key={t}
                  className="rounded-md bg-[var(--glassBg)] px-1.5 py-0.5"
                >
                  {progress < 0
                    ? labels.yard
                    : progress >= snapshot.length
                      ? labels.finish
                      : `${progress}/${snapshot.length}`}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {snapshot.die !== null && (
        <p className="text-[13px] text-[var(--textSecondary)]">
          {labels.die(snapshot.die)}
        </p>
      )}
    </div>
  );
}
