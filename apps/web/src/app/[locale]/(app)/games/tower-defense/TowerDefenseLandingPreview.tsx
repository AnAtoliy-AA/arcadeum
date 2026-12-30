'use client';

import { GameLandingPreview } from '@/features/games/ui/landing/GameLandingPreview';
import { getTowerDefenseTheme } from '@/widgets/StrategyGames/TowerDefenseGame/lib/theme';
import {
  GRID_HEIGHT,
  GRID_WIDTH,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import {
  PATH,
  isPathCell,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.map';

/** Fixed mid-wave snapshot for the decorative preview. */
const TOWERS: ReadonlyArray<{ seat: number; x: number; y: number; g: string }> =
  [
    { seat: 0, x: 2, y: 2, g: '🏹' },
    { seat: 1, x: 5, y: 0, g: '🎯' },
    { seat: 0, x: 6, y: 2, g: '💣' },
    { seat: 2, x: 3, y: 4, g: '❄️' },
    { seat: 1, x: 7, y: 4, g: '🏹' },
  ];
const ENEMIES: ReadonlyArray<{ idx: number; g: string }> = [
  { idx: 3, g: '👾' },
  { idx: 6, g: '🐗' },
  { idx: 15, g: '🦏' },
  { idx: 22, g: '👾' },
];

export function TowerDefenseLandingPreview() {
  return (
    <GameLandingPreview
      render={(themeId) => {
        const theme = getTowerDefenseTheme(themeId);
        const towerAt = new Map(TOWERS.map((t) => [`${t.x},${t.y}`, t]));
        const enemyAt = new Map(
          ENEMIES.map((e) => [`${PATH[e.idx].x},${PATH[e.idx].y}`, e]),
        );
        const last = PATH[PATH.length - 1];

        return (
          <div
            aria-hidden="true"
            className="box-border mx-auto w-full max-w-[340px] overflow-hidden rounded-2xl border shadow-xl sm:max-w-[420px]"
            style={{
              aspectRatio: `${GRID_WIDTH} / ${GRID_HEIGHT}`,
              background: theme.boardBackground,
              borderColor: theme.border,
              containerType: 'inline-size',
              display: 'grid',
              gridTemplateColumns: `repeat(${GRID_WIDTH}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_HEIGHT}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: GRID_WIDTH * GRID_HEIGHT }, (_, i) => {
              const x = i % GRID_WIDTH;
              const y = Math.floor(i / GRID_WIDTH);
              const key = `${x},${y}`;
              const tower = towerAt.get(key);
              const enemy = enemyAt.get(key);
              const isBase = last.x === x && last.y === y;
              return (
                <div
                  key={key}
                  className="flex items-center justify-center"
                  style={{
                    background: isPathCell(x, y)
                      ? theme.path
                      : (x + y) % 2 === 0
                        ? theme.grass
                        : theme.grassAlt,
                    boxShadow: tower
                      ? `inset 0 0 0 2px ${theme.playerColors[tower.seat]}`
                      : undefined,
                    fontSize: '5cqw',
                  }}
                >
                  {tower ? tower.g : enemy ? enemy.g : isBase ? '🏰' : null}
                </div>
              );
            })}
          </div>
        );
      }}
    />
  );
}
