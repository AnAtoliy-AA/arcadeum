import type { TowerDefenseThemeMeta } from '../data/tower-defense-themes';
import { getTowerDefenseTheme } from '@/widgets/StrategyGames/TowerDefenseGame/lib/theme';
import {
  GRID_HEIGHT,
  GRID_WIDTH,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import {
  PATH,
  isPathCell,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.map';

interface Props {
  theme: TowerDefenseThemeMeta;
  size?: 'sm' | 'lg';
}

/** Fixed mid-wave snapshot: tower cells (seat, x, y) and enemy path indexes. */
const TOWERS: ReadonlyArray<{ seat: number; x: number; y: number }> = [
  { seat: 0, x: 2, y: 2 },
  { seat: 1, x: 5, y: 0 },
  { seat: 0, x: 6, y: 2 },
  { seat: 2, x: 3, y: 4 },
  { seat: 1, x: 7, y: 4 },
];
const ENEMIES: ReadonlyArray<number> = [3, 6, 15, 22];

export function TowerDefenseBoardPoster({ theme: meta, size = 'sm' }: Props) {
  const big = size === 'lg';
  const w = big ? 400 : 240;
  const h = big ? 320 : 135;
  const theme = getTowerDefenseTheme(meta.id);

  const cell = Math.min(w / GRID_WIDTH, h / GRID_HEIGHT) * (big ? 0.96 : 1.02);
  const ox = (w - cell * GRID_WIDTH) / 2;
  const oy = (h - cell * GRID_HEIGHT) / 2;
  const cx = (x: number) => ox + (x + 0.5) * cell;
  const cy = (y: number) => oy + (y + 0.5) * cell;
  const first = PATH[0];
  const last = PATH[PATH.length - 1];

  return (
    <svg
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
      viewBox={`0 0 ${w} ${h}`}
    >
      <rect fill={theme.boardBackground} height={h} width={w} />
      {Array.from({ length: GRID_WIDTH * GRID_HEIGHT }, (_, i) => {
        const x = i % GRID_WIDTH;
        const y = Math.floor(i / GRID_WIDTH);
        return (
          <rect
            key={i}
            fill={
              isPathCell(x, y)
                ? theme.path
                : (x + y) % 2 === 0
                  ? theme.grass
                  : theme.grassAlt
            }
            height={cell}
            width={cell}
            x={ox + x * cell}
            y={oy + y * cell}
          />
        );
      })}
      {TOWERS.map((tw) => (
        <rect
          key={`${tw.x}-${tw.y}`}
          fill={theme.playerColors[tw.seat]}
          height={cell * 0.62}
          rx={cell * 0.14}
          stroke={theme.border}
          strokeWidth={1}
          width={cell * 0.62}
          x={cx(tw.x) - cell * 0.31}
          y={cy(tw.y) - cell * 0.31}
        />
      ))}
      {ENEMIES.map((idx) => (
        <circle
          key={idx}
          cx={cx(PATH[idx].x)}
          cy={cy(PATH[idx].y)}
          fill={theme.danger}
          r={cell * 0.28}
          stroke={theme.border}
          strokeWidth={1}
        />
      ))}
      <circle
        cx={cx(first.x)}
        cy={cy(first.y)}
        fill={theme.accent}
        r={cell * 0.2}
      />
      <rect
        fill={theme.gold}
        height={cell * 0.6}
        rx={cell * 0.1}
        width={cell * 0.6}
        x={cx(last.x) - cell * 0.3}
        y={cy(last.y) - cell * 0.3}
      />
    </svg>
  );
}
