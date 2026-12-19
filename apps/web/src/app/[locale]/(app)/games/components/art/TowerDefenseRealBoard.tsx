import React from 'react';
import {
  GRID_HEIGHT,
  GRID_WIDTH,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import {
  PATH,
  isPathCell,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.map';

const CELL = 30;
const BOARD_X = 30;
const BOARD_Y = 5;

const TOWERS: ReadonlyArray<{ x: number; y: number; color: string }> = [
  { x: 2, y: 2, color: '#38bdf8' },
  { x: 5, y: 0, color: '#f472b6' },
  { x: 6, y: 2, color: '#38bdf8' },
  { x: 3, y: 4, color: '#a3e635' },
  { x: 7, y: 4, color: '#f472b6' },
  { x: 4, y: 6, color: '#fbbf24' },
];
const ENEMIES: ReadonlyArray<number> = [2, 5, 14, 21];

/** Static mid-wave map for the games catalog and the AI game picker. */
export function TowerDefenseRealBoard() {
  const cx = (x: number) => BOARD_X + (x + 0.5) * CELL;
  const cy = (y: number) => BOARD_Y + (y + 0.5) * CELL;
  const last = PATH[PATH.length - 1];
  return (
    <svg
      viewBox="0 0 360 220"
      preserveAspectRatio="xMidYMid meet"
      className="w-full h-full select-none"
      aria-hidden="true"
    >
      <rect width="360" height="220" fill="#07120d" />
      <rect
        x={BOARD_X - 4}
        y={BOARD_Y - 4}
        width={GRID_WIDTH * CELL + 8}
        height={GRID_HEIGHT * CELL + 8}
        rx="10"
        fill="#0f2a1d"
        stroke="#22c55e"
        strokeOpacity="0.5"
        strokeWidth="2"
      />
      {Array.from({ length: GRID_WIDTH * GRID_HEIGHT }, (_, i) => {
        const x = i % GRID_WIDTH;
        const y = Math.floor(i / GRID_WIDTH);
        const path = isPathCell(x, y);
        return (
          <rect
            key={i}
            x={BOARD_X + x * CELL}
            y={BOARD_Y + y * CELL}
            width={CELL}
            height={CELL}
            fill={path ? '#7f5539' : (x + y) % 2 === 0 ? '#14532d' : '#166534'}
            fillOpacity={path ? 0.85 : 0.55}
          />
        );
      })}
      {TOWERS.map((t) => (
        <g key={`${t.x}-${t.y}`}>
          <circle
            cx={cx(t.x)}
            cy={cy(t.y)}
            r={CELL * 1.6}
            fill={t.color}
            fillOpacity="0.07"
          />
          <rect
            x={cx(t.x) - 10}
            y={cy(t.y) - 10}
            width="20"
            height="20"
            rx="4"
            fill={t.color}
            stroke="#07120d"
            strokeWidth="2"
          />
        </g>
      ))}
      {ENEMIES.map((idx) => (
        <circle
          key={idx}
          cx={cx(PATH[idx].x)}
          cy={cy(PATH[idx].y)}
          r="8"
          fill="#ef4444"
          stroke="#07120d"
          strokeWidth="2"
        />
      ))}
      <rect
        x={cx(last.x) - 11}
        y={cy(last.y) - 11}
        width="22"
        height="22"
        rx="3"
        fill="#facc15"
        stroke="#07120d"
        strokeWidth="2"
      />
    </svg>
  );
}
