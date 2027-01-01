import {
  ENEMY_STATS,
  ENEMY_TYPES,
  LEVEL_DAMAGE_BONUS,
  MAX_WAVE_STEPS,
  DEFAULT_TARGET_MODE,
  DIFFICULTY_SETTINGS,
  PLAYER_HP_SCALE,
  RULES_VERSION,
  type TowerDefenseDifficulty,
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
export function waveComposition(
  wave: number,
  rules: number = RULES_VERSION,
): EnemyType[] {
  const modern = rules >= 2;
  const armored = modern && wave >= 4 ? Math.floor((wave - 2) / 2) : 0;
  const flyers = modern && wave >= 6 ? wave - 4 : 0;
  const grunts = 5 + 3 * wave;
  const runners = wave >= 2 ? Math.floor(wave * 2) : 0;
  const tanks = wave >= 3 ? wave - 2 : 0;
  const boss = wave % 5 === 0 ? 1 : 0;
  return [
    ...Array<EnemyType>(grunts).fill('grunt'),
    ...Array<EnemyType>(runners).fill('runner'),
    ...Array<EnemyType>(tanks).fill('tank'),
    ...Array<EnemyType>(armored).fill('armored'),
    ...Array<EnemyType>(flyers).fill('flyer'),
    ...Array<EnemyType>(boss).fill('boss'),
  ];
}

/** Enemy hit points scale with the wave number and the party size. */
export function enemyHp(
  type: EnemyType,
  wave: number,
  playerCount: number,
  difficulty: TowerDefenseDifficulty = 'normal',
): number {
  const scale =
    DIFFICULTY_SETTINGS[difficulty].hpScale *
    (1 + WAVE_HP_GROWTH * (wave - 1) + WAVE_HP_ACCEL * (wave - 1) ** 2) *
    (1 + PLAYER_HP_SCALE * Math.max(0, playerCount - 1));
  return Math.round(ENEMY_STATS[type].hp * scale);
}

/** Gold every living player gets for clearing wave `wave`. */
export function clearBonus(wave: number): number {
  return 10 + 3 * wave;
}

/** Chain lightning reaches enemies within this squared distance (1.5 cells). */
const CHAIN_RADIUS_SQ = 2.25;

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
  difficulty?: TowerDefenseDifficulty;
  /** Ruleset of the wave; omit for the original (version 1) rules. */
  rules?: number;
}

/** Picks the enemy a tower shoots at, following its target mode. */
function pickTarget(tower: Tower, candidates: SimEnemy[]): SimEnemy | null {
  let best: SimEnemy | null = null;
  const mode = tower.target ?? DEFAULT_TARGET_MODE;
  for (const e of candidates) {
    if (!best) {
      best = e;
      continue;
    }
    let better: boolean;
    switch (mode) {
      case 'last':
        better = e.idx < best.idx;
        break;
      case 'strongest':
        better = e.hp > best.hp || (e.hp === best.hp && e.idx > best.idx);
        break;
      case 'closest': {
        const de = distSq(tower, PATH[e.idx]);
        const db = distSq(tower, PATH[best.idx]);
        better = de < db || (de === db && e.idx > best.idx);
        break;
      }
      default:
        better = e.idx > best.idx;
    }
    if (better) best = e;
  }
  return best;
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
  const rules = ctx.rules ?? 1;
  const difficulty = ctx.difficulty ?? 'normal';
  const queue = waveComposition(wave, rules);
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
      const hp = enemyHp(type, wave, ctx.playerCount, difficulty);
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
      const candidates = enemies.filter(
        (e) =>
          e.hp > 0 &&
          e.idx <= lastIdx &&
          distSq(tower, PATH[e.idx]) <= r2 &&
          !(stats.groundOnly && ENEMY_STATS[e.type].flying),
      );
      const target = pickTarget(tower, candidates);
      if (!target) continue;
      cooldowns.set(tower.id, stats.cooldown - 1);
      shots.push([tower.id, target.id]);
      const dmg = towerDamage(tower);
      const hit: SimEnemy[] = [target];
      if (stats.chain > 0) {
        const center = PATH[target.idx];
        const jumps = enemies
          .filter((e) => e !== target && e.hp > 0 && e.idx <= lastIdx)
          .filter((e) => distSq(center, PATH[e.idx]) <= CHAIN_RADIUS_SQ)
          .sort(
            (a, b) =>
              distSq(center, PATH[a.idx]) - distSq(center, PATH[b.idx]) ||
              a.id - b.id,
          )
          .slice(0, stats.chain);
        hit.push(...jumps);
      }
      if (stats.splash > 0) {
        const center = PATH[target.idx];
        for (const e of enemies) {
          if (e === target || e.hp <= 0 || e.idx > lastIdx) continue;
          if (ENEMY_STATS[e.type].flying) continue;
          const c = PATH[e.idx];
          if (
            Math.abs(c.x - center.x) <= stats.splash &&
            Math.abs(c.y - center.y) <= stats.splash
          )
            hit.push(e);
        }
      }
      for (const e of hit) {
        e.hp -= Math.max(1, dmg - ENEMY_STATS[e.type].armor);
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
