import {
  ENEMY_STATS,
  ENEMY_TYPES,
  LEVEL_DAMAGE_BONUS,
  MAX_WAVE_STEPS,
  PLAYER_HP_SCALE,
  SPAWN_GAP,
  TOWER_STATS,
  WAVE_HP_ACCEL,
  WAVE_HP_GROWTH,
  type EnemyType,
  type TowerDefenseMode,
} from './tower-defense.constants';
import { PATH, distSq } from './tower-defense.map';
import type {
  FrameEnemy,
  Tower,
  WaveFrame,
  WaveSimulation,
} from './tower-defense.types';

/** Damage of one shot from a tower, including its level bonus. */
export function towerDamage(tower: Pick<Tower, 'type' | 'level'>): number {
  const base = TOWER_STATS[tower.type].damage;
  return Math.round(base * (1 + LEVEL_DAMAGE_BONUS * (tower.level - 1)));
}

/** Ordered enemy types for a wave (deterministic). */
export function waveComposition(wave: number): EnemyType[] {
  const grunts = 5 + 3 * wave;
  const runners = wave >= 2 ? Math.floor(wave * 2) : 0;
  const tanks = wave >= 3 ? wave - 2 : 0;
  const boss = wave % 5 === 0 ? 1 : 0;
  return [
    ...Array<EnemyType>(grunts).fill('grunt'),
    ...Array<EnemyType>(runners).fill('runner'),
    ...Array<EnemyType>(tanks).fill('tank'),
    ...Array<EnemyType>(boss).fill('boss'),
  ];
}

/** Enemy hit points scale with the wave number and the party size. */
export function enemyHp(
  type: EnemyType,
  wave: number,
  playerCount: number,
): number {
  const scale =
    (1 + WAVE_HP_GROWTH * (wave - 1) + WAVE_HP_ACCEL * (wave - 1) ** 2) *
    (1 + PLAYER_HP_SCALE * Math.max(0, playerCount - 1));
  return Math.round(ENEMY_STATS[type].hp * scale);
}

/** Gold every living player gets for clearing wave `wave`. */
export function clearBonus(wave: number): number {
  return 10 + 3 * wave;
}

interface SimEnemy {
  id: number;
  type: EnemyType;
  hp: number;
  maxHp: number;
  idx: number;
  carry: number;
  slow: number;
}

export interface SimContext {
  mode?: TowerDefenseMode;
  playerCount: number;
}

/**
 * Runs one wave to completion. Pure and deterministic: the server uses the
 * summary to update state, and the web client replays `frames` to animate it.
 */
export function simulateWave(
  towers: readonly Tower[],
  wave: number,
  ctx: SimContext,
): WaveSimulation {
  const queue = waveComposition(wave);
  const ordered = [...towers].sort((a, b) => a.id - b.id);
  const cooldowns = new Map<number, number>();
  for (const t of ordered) cooldowns.set(t.id, 0);

  const enemies: SimEnemy[] = [];
  const frames: WaveFrame[] = [];
  const goldEarned: Record<string, number> = {};
  const killsByPlayer: Record<string, number> = {};
  let spawned = 0;
  let killed = 0;
  let leaked = 0;
  let baseDamage = 0;
  let nextId = 1;
  const lastIdx = PATH.length - 1;

  for (let step = 0; step < MAX_WAVE_STEPS; step++) {
    // 1. Spawn.
    if (spawned < queue.length && step % SPAWN_GAP === 0) {
      const type = queue[spawned++];
      const hp = enemyHp(type, wave, ctx.playerCount);
      enemies.push({
        id: nextId++,
        type,
        hp,
        maxHp: hp,
        idx: 0,
        carry: 0,
        slow: 0,
      });
    }

    // 2. Move (a slowed enemy moves at half speed); the end of the path leaks.
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      e.carry += ENEMY_STATS[e.type].speed * (e.slow > 0 ? 0.5 : 1);
      if (e.slow > 0) e.slow--;
      const move = Math.floor(e.carry);
      e.carry -= move;
      e.idx += move;
      if (e.idx > lastIdx) {
        e.hp = 0;
        leaked++;
        baseDamage += ENEMY_STATS[e.type].damage;
      }
    }

    // 3. Towers fire at the enemy furthest along the path in range.
    const shots: Array<[number, number]> = [];
    for (const tower of ordered) {
      const cd = cooldowns.get(tower.id) ?? 0;
      if (cd > 0) {
        cooldowns.set(tower.id, cd - 1);
        continue;
      }
      const stats = TOWER_STATS[tower.type];
      const r2 = stats.range * stats.range;
      let target: SimEnemy | null = null;
      for (const e of enemies) {
        if (e.hp <= 0 || e.idx > lastIdx) continue;
        if (distSq(tower, PATH[e.idx]) > r2) continue;
        if (!target || e.idx > target.idx) target = e;
      }
      if (!target) continue;
      cooldowns.set(tower.id, stats.cooldown - 1);
      shots.push([tower.id, target.id]);
      const dmg = towerDamage(tower);
      const hit: SimEnemy[] = [target];
      if (stats.splash > 0) {
        const center = PATH[target.idx];
        for (const e of enemies) {
          if (e === target || e.hp <= 0 || e.idx > lastIdx) continue;
          const c = PATH[e.idx];
          if (
            Math.abs(c.x - center.x) <= stats.splash &&
            Math.abs(c.y - center.y) <= stats.splash
          )
            hit.push(e);
        }
      }
      for (const e of hit) {
        e.hp -= dmg;
        if (stats.slow > 0) e.slow = Math.max(e.slow, stats.slow);
        if (e.hp <= 0) {
          killed++;
          const reward = ENEMY_STATS[e.type].reward;
          goldEarned[tower.ownerId] = (goldEarned[tower.ownerId] ?? 0) + reward;
          killsByPlayer[tower.ownerId] =
            (killsByPlayer[tower.ownerId] ?? 0) + 1;
        }
      }
    }

    // 4. Record the frame (alive enemies only), then drop the dead.
    const frameEnemies: FrameEnemy[] = [];
    for (const e of enemies) {
      if (e.hp > 0 && e.idx <= lastIdx)
        frameEnemies.push([
          e.id,
          ENEMY_TYPES.indexOf(e.type),
          e.idx,
          e.hp,
          e.maxHp,
        ]);
    }
    frames.push({ step, enemies: frameEnemies, shots });
    for (let i = enemies.length - 1; i >= 0; i--) {
      if (enemies[i].hp <= 0) enemies.splice(i, 1);
    }

    if (spawned >= queue.length && enemies.length === 0) break;
  }

  // Safety net: anything still alive after the step cap counts as a leak.
  for (const e of enemies) {
    if (e.hp <= 0) continue;
    leaked++;
    baseDamage += ENEMY_STATS[e.type].damage;
  }

  return {
    frames,
    enemiesTotal: queue.length,
    killed,
    leaked,
    baseDamage,
    goldEarned,
    killsByPlayer,
  };
}
