import { PATH } from '@arcadeum/games-core/games/tower-defense/tower-defense.map';
import type { WaveFrame } from '../types';

export interface HitEvent {
  /** Stable React key: enemy id plus the step it happened on. */
  key: string;
  x: number;
  y: number;
  /** Damage dealt this step, or null when the enemy was defeated. */
  amount: number | null;
}

/**
 * What happened to enemies between two replay frames: health lost, or
 * defeated (gone from the frame before reaching the end of the path).
 */
export function hitEvents(
  prev: WaveFrame | null,
  cur: WaveFrame | null,
): HitEvent[] {
  if (!prev || !cur) return [];
  const now = new Map(cur.enemies.map((e) => [e[0], e]));
  const events: HitEvent[] = [];
  for (const [id, , pathIdx, hp] of prev.enemies) {
    const after = now.get(id);
    const cell = PATH[after ? after[2] : pathIdx];
    if (!cell) continue;
    if (after) {
      const lost = hp - after[3];
      if (lost > 0)
        events.push({
          key: `${id}-${cur.step}`,
          x: cell.x,
          y: cell.y,
          amount: lost,
        });
    } else if (pathIdx < PATH.length - 1 && hp > 0) {
      events.push({
        key: `${id}-${cur.step}`,
        x: cell.x,
        y: cell.y,
        amount: null,
      });
    }
  }
  return events;
}

/** Health bar color: green while healthy, amber when hurt, red when nearly dead. */
export function hpColor(ratio: number): string {
  if (ratio > 0.6) return 'var(--td-success, #22c55e)';
  if (ratio > 0.3) return '#facc15';
  return '#ef4444';
}
