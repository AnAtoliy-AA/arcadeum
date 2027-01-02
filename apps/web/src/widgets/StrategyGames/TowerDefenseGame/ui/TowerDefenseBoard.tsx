'use client';

import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useBoardKeyboardNavigation } from '@/shared/lib/a11y';
import { useTranslation } from '@/shared/i18n/useTranslation';
import {
  GRID_HEIGHT,
  GRID_WIDTH,
  MAX_TOWER_LEVEL,
  TOWER_STATS,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import {
  PATH,
  isPathCell,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.map';
import { ENEMY_GLYPH, TOWER_GLYPH } from '../lib/constants';
import { hitEvents, hpColor } from '../lib/hits';
import { towerDefenseVars } from '../lib/theme';
import { useTowerDefenseTheme } from '../lib/TowerDefenseThemeContext';
import type { Tower, TowerType, WaveFrame } from '../types';

interface TowerDefenseBoardProps {
  towers: Tower[];
  /** Current replay frame; null outside a wave. */
  frame: WaveFrame | null;
  /** The frame before `frame`; lets the board show damage numbers. */
  prevFrame?: WaveFrame | null;
  /** Big centered text at the start of a wave (for example "Wave 3"). */
  banner?: string | null;
  /** Touch devices: the tile waiting for a confirm tap. */
  pendingCell?: { x: number; y: number } | null;
  /** Called when a placement is tried on a tile that cannot be built on. */
  onInvalidCell?: (x: number, y: number) => void;
  selectedTowerId: number | null;
  /** Tower type the player is about to place, if any. */
  placingType: TowerType | null;
  /** Seat color per player id, to tell whose tower is whose. */
  ownerColors: Record<string, string>;
  /** Dims the cursor when the viewer cannot build right now (towers stay inspectable). */
  disabled: boolean;
  /** Duration of one enemy step animation (shorter at higher replay speeds). */
  stepMs?: number;
  onCellClick: (x: number, y: number) => void;
  onTowerClick: (towerId: number) => void;
  onDeselect: () => void;
}

const CELL_PCT_X = 100 / GRID_WIDTH;
const CELL_PCT_Y = 100 / GRID_HEIGHT;

function TowerDefenseBoardImpl({
  towers,
  frame,
  prevFrame = null,
  banner = null,
  pendingCell = null,
  onInvalidCell,
  selectedTowerId,
  placingType,
  ownerColors,
  disabled,
  stepMs = 100,
  onCellClick,
  onTowerClick,
  onDeselect,
}: TowerDefenseBoardProps) {
  const { t } = useTranslation();
  const theme = useTowerDefenseTheme();
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [flash, setFlash] = useState<{ x: number; y: number } | null>(null);
  const hits = useMemo(() => hitEvents(prevFrame, frame), [prevFrame, frame]);

  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => setFlash(null), 450);
    return () => window.clearTimeout(id);
  }, [flash]);

  const towerAt = useMemo(() => {
    const map = new Map<string, Tower>();
    for (const tw of towers) map.set(`${tw.x},${tw.y}`, tw);
    return map;
  }, [towers]);
  const towerById = useMemo(
    () => new Map(towers.map((tw) => [tw.id, tw])),
    [towers],
  );

  const activate = useCallback(
    ({ row, col }: { row: number; col: number }) => {
      const tower = towerAt.get(`${col},${row}`);
      if (tower) onTowerClick(tower.id);
      else if (!isPathCell(col, row)) onCellClick(col, row);
      else if (placingType) {
        setFlash({ x: col, y: row });
        onInvalidCell?.(col, row);
      }
    },
    [towerAt, onTowerClick, onCellClick, onInvalidCell, placingType],
  );

  const { gridProps, getCellProps } = useBoardKeyboardNavigation({
    rows: GRID_HEIGHT,
    cols: GRID_WIDTH,
    onActivate: activate,
    onDeselect,
  });

  const towerName = (type: TowerType) =>
    t(`games.tower_defense_v1.towers.${type}.name`);

  const rangeTarget = useMemo(() => {
    if (placingType && pendingCell) {
      return {
        x: pendingCell.x,
        y: pendingCell.y,
        range: TOWER_STATS[placingType].range,
      };
    }
    if (placingType && hover && !isPathCell(hover.x, hover.y)) {
      return { x: hover.x, y: hover.y, range: TOWER_STATS[placingType].range };
    }
    const selected = selectedTowerId ? towerById.get(selectedTowerId) : null;
    return selected
      ? {
          x: selected.x,
          y: selected.y,
          range: TOWER_STATS[selected.type].range,
        }
      : null;
  }, [placingType, pendingCell, hover, selectedTowerId, towerById]);

  const enemyById = new Map(frame?.enemies.map((e) => [e[0], e]) ?? []);
  const last = PATH[PATH.length - 1];

  const rows: React.ReactNode[] = [];
  for (let y = 0; y < GRID_HEIGHT; y++) {
    const cells: React.ReactNode[] = [];
    for (let x = 0; x < GRID_WIDTH; x++) {
      const onPath = isPathCell(x, y);
      const tower = towerAt.get(`${x},${y}`);
      const cellProps = getCellProps(y, x);
      const shade =
        (x + y) % 2 === 0 ? 'var(--td-grass)' : 'var(--td-grass-alt)';

      if (onPath) {
        const isStart = PATH[0].x === x && PATH[0].y === y;
        const isEnd = last.x === x && last.y === y;
        cells.push(
          <div
            key={`${x}-${y}`}
            role="gridcell"
            aria-label={t('games.tower_defense_v1.game.pathAria', { x, y })}
            data-testid={`td-path-${x}-${y}`}
            onClick={() => {
              if (!placingType) return;
              setFlash({ x, y });
              onInvalidCell?.(x, y);
            }}
            onMouseEnter={() => placingType && setHover({ x, y })}
            onMouseLeave={() => setHover(null)}
            className="flex items-center justify-center"
            style={{
              background: 'var(--td-path)',
              boxShadow:
                flash?.x === x && flash.y === y
                  ? 'inset 0 0 0 3px #ef4444'
                  : hover?.x === x && hover.y === y && placingType
                    ? 'inset 0 0 0 2px #ef4444'
                    : 'inset 0 0 0 1px var(--td-path-edge)',
              cursor: placingType ? 'not-allowed' : undefined,
              fontSize: '5cqw',
            }}
            {...cellProps}
          >
            {isStart ? '🚪' : isEnd ? '🏰' : null}
          </div>,
        );
        continue;
      }

      const selected = !!tower && tower.id === selectedTowerId;
      const ring = tower ? ownerColors[tower.ownerId] : undefined;
      cells.push(
        <button
          key={`${x}-${y}`}
          type="button"
          role="gridcell"
          aria-label={
            tower
              ? t('games.tower_defense_v1.game.towerAria', {
                  tower: towerName(tower.type),
                  level: tower.level,
                  x,
                  y,
                })
              : t('games.tower_defense_v1.game.tileAria', { x, y })
          }
          data-testid={`td-tile-${x}-${y}`}
          onClick={() => (tower ? onTowerClick(tower.id) : onCellClick(x, y))}
          onMouseEnter={() => setHover({ x, y })}
          onMouseLeave={() => setHover(null)}
          className="relative flex items-center justify-center transition-[filter] duration-150 hover:brightness-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--td-accent)]"
          style={{
            background: shade,
            boxShadow:
              pendingCell?.x === x && pendingCell.y === y
                ? 'inset 0 0 0 3px var(--td-highlight)'
                : selected
                  ? 'inset 0 0 0 2px var(--td-highlight)'
                  : ring
                    ? `inset 0 0 0 2px ${ring}`
                    : 'inset 0 0 0 1px var(--td-border)',
            fontSize: '5cqw',
            cursor: disabled ? 'default' : 'pointer',
          }}
          {...cellProps}
        >
          {tower ? (
            <>
              <span aria-hidden="true">{TOWER_GLYPH[tower.type]}</span>
              <span
                aria-hidden="true"
                className="absolute bottom-[3%] flex gap-[2%]"
                style={{ fontSize: '1.6cqw', lineHeight: 1 }}
              >
                {Array.from({ length: MAX_TOWER_LEVEL }, (_, i) => (
                  <span
                    key={i}
                    style={{
                      opacity: i < tower.level ? 1 : 0.2,
                      color: 'var(--td-gold)',
                    }}
                  >
                    ●
                  </span>
                ))}
              </span>
            </>
          ) : null}
        </button>,
      );
    }
    rows.push(
      // `contents` keeps the CSS grid layout while giving screen readers rows.
      <div key={y} role="row" className="contents">
        {cells}
      </div>,
    );
  }

  return (
    <div
      data-testid="td-board"
      role="grid"
      aria-label={t('games.tower_defense_v1.game.boardAria', {
        width: GRID_WIDTH,
        height: GRID_HEIGHT,
      })}
      className="relative mx-auto w-full overflow-hidden rounded-xl"
      style={{
        ...towerDefenseVars(theme),
        width: '100%',
        boxSizing: 'border-box',
        aspectRatio: `${GRID_WIDTH} / ${GRID_HEIGHT}`,
        containerType: 'inline-size',
        background: 'var(--td-board)',
        border: '1px solid var(--td-border)',
        touchAction: 'manipulation',
      }}
      {...gridProps}
    >
      <div
        className="absolute inset-0 grid"
        style={{
          gridTemplateColumns: `repeat(${GRID_WIDTH}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_HEIGHT}, 1fr)`,
        }}
      >
        {rows}
      </div>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
        preserveAspectRatio="none"
      >
        {rangeTarget ? (
          <circle
            cx={rangeTarget.x + 0.5}
            cy={rangeTarget.y + 0.5}
            r={rangeTarget.range}
            fill="var(--td-glow)"
            stroke="var(--td-highlight)"
            strokeWidth={0.05}
            strokeDasharray="0.2 0.12"
          />
        ) : null}
        {frame?.shots.map(([towerId, enemyId], i) => {
          const tw = towerById.get(towerId);
          const en = enemyById.get(enemyId);
          if (!tw || !en) return null;
          const cell = PATH[en[2]];
          return (
            <line
              key={`${towerId}-${enemyId}-${i}`}
              x1={tw.x + 0.5}
              y1={tw.y + 0.5}
              x2={cell.x + 0.5}
              y2={cell.y + 0.5}
              stroke="var(--td-highlight)"
              strokeWidth={0.09}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {frame?.enemies.map(([id, typeIdx, pathIdx, hp, maxHp]) => {
          const cell = PATH[pathIdx];
          if (!cell) return null;
          return (
            <div
              key={id}
              data-testid="td-enemy"
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
              style={{
                left: `${(cell.x + 0.5) * CELL_PCT_X}%`,
                top: `${(cell.y + 0.5) * CELL_PCT_Y}%`,
                transition: `left ${stepMs}ms linear, top ${stepMs}ms linear`,
                fontSize: '5cqw',
                lineHeight: 1,
              }}
            >
              <span>{ENEMY_GLYPH[typeIdx]}</span>
              <span
                className="mt-[2%] block rounded-full"
                style={{
                  width: '4.4cqw',
                  height: '0.7cqw',
                  background: 'rgba(0,0,0,0.45)',
                }}
              >
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${Math.max(0, (hp / maxHp) * 100)}%`,
                    background: hpColor(hp / maxHp),
                  }}
                />
              </span>
            </div>
          );
        })}
        {hits.map((h) => (
          <span
            key={h.key}
            data-testid="td-hit"
            className="td-hit absolute -translate-x-1/2 font-extrabold"
            style={{
              left: `${(h.x + 0.5) * CELL_PCT_X}%`,
              top: `${(h.y + 0.1) * CELL_PCT_Y}%`,
              fontSize: '2.6cqw',
              color: h.amount === null ? '#facc15' : '#ffffff',
              textShadow: '0 1px 2px rgba(0,0,0,0.9)',
            }}
          >
            {h.amount === null ? '💥' : `-${h.amount}`}
          </span>
        ))}
      </div>

      {banner ? (
        <div
          aria-hidden="true"
          data-testid="td-banner"
          className="td-banner pointer-events-none absolute inset-x-0 top-[38%] text-center font-black uppercase tracking-widest"
          style={{
            fontSize: '6cqw',
            color: '#ffffff',
            textShadow: '0 2px 8px rgba(0,0,0,0.85)',
          }}
        >
          {banner}
        </div>
      ) : null}

      <style>{`
        @keyframes td-float { from { transform: translate(-50%, 0); opacity: 1; } to { transform: translate(-50%, -140%); opacity: 0; } }
        @keyframes td-banner { 0% { opacity: 0; transform: scale(0.9); } 15% { opacity: 1; transform: scale(1); } 85% { opacity: 1; } 100% { opacity: 0; } }
        .td-hit { animation: td-float 600ms ease-out forwards; }
        .td-banner { animation: td-banner 1500ms ease-out forwards; }
        @media (prefers-reduced-motion: reduce) {
          .td-hit, .td-banner { animation: none; }
        }
      `}</style>
    </div>
  );
}

export const TowerDefenseBoard = memo(TowerDefenseBoardImpl);
