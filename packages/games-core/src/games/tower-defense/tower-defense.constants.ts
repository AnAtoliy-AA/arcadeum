import type { AiDifficulty } from '../../lib/ai-difficulty';

export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 4;

/** Gameplay rule presets: how many waves must be survived. */
export const MODES = ['quick', 'classic', 'marathon'] as const;
export type TowerDefenseMode = (typeof MODES)[number];

export const WAVES_BY_MODE: Record<TowerDefenseMode, number> = {
  quick: 6,
  classic: 12,
  marathon: 20,
};

export const GAME_PHASE = {
  LOBBY: 'lobby',
  PLAYING: 'playing',
  GAME_OVER: 'game_over',
} as const;
export type GamePhase = (typeof GAME_PHASE)[keyof typeof GAME_PHASE];

export const GRID_WIDTH = 10;
export const GRID_HEIGHT = 7;

/** Corner points of the enemy path as [x, y]; consecutive points share a row or column. */
export const PATH_WAYPOINTS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [8, 1],
  [8, 3],
  [1, 3],
  [1, 5],
  [9, 5],
];

export const START_GOLD = 120;
export const BASE_HEALTH = 20;
export const MAX_TOWER_LEVEL = 3;
/** Share of invested gold refunded when selling a tower. */
export const SELL_REFUND_RATIO = 0.6;
/** Extra enemy toughness per additional player (co-op scaling). */
export const PLAYER_HP_SCALE = 0.15;
/** Enemy toughness growth per wave. */
export const WAVE_HP_GROWTH = 0.5;
/** Extra quadratic growth so late waves outpace a fully built board. */
export const WAVE_HP_ACCEL = 0.08;
/** Hard cap on simulation steps so a wave always terminates. */
export const MAX_WAVE_STEPS = 600;
/** Steps between two enemies leaving the spawn point. */
export const SPAWN_GAP = 2;

export const TOWER_TYPES = ['arrow', 'cannon', 'frost', 'sniper'] as const;
export type TowerType = (typeof TOWER_TYPES)[number];

export interface TowerStats {
  cost: number;
  /** Radius in grid cells (Euclidean). */
  range: number;
  damage: number;
  /** Steps between shots. */
  cooldown: number;
  /** Chebyshev radius of splash damage around the target (0 = none). */
  splash: number;
  /** Steps of slow applied on hit (0 = none). */
  slow: number;
}

export const TOWER_STATS: Record<TowerType, TowerStats> = {
  arrow: { cost: 40, range: 2, damage: 8, cooldown: 1, splash: 0, slow: 0 },
  cannon: { cost: 75, range: 2, damage: 22, cooldown: 2, splash: 1, slow: 0 },
  frost: { cost: 60, range: 2, damage: 3, cooldown: 1, splash: 0, slow: 3 },
  sniper: { cost: 100, range: 4, damage: 45, cooldown: 3, splash: 0, slow: 0 },
};

/** Damage multiplier per level above 1. */
export const LEVEL_DAMAGE_BONUS = 0.6;

export const ENEMY_TYPES = ['grunt', 'runner', 'tank', 'boss'] as const;
export type EnemyType = (typeof ENEMY_TYPES)[number];

export interface EnemyStats {
  hp: number;
  /** Path cells per step (fractions accumulate). */
  speed: number;
  /** Gold paid to the owner of the tower that lands the kill. */
  reward: number;
  /** Base health lost if it reaches the end. */
  damage: number;
}

export const ENEMY_STATS: Record<EnemyType, EnemyStats> = {
  grunt: { hp: 30, speed: 1, reward: 5, damage: 1 },
  runner: { hp: 18, speed: 2, reward: 6, damage: 1 },
  tank: { hp: 90, speed: 0.75, reward: 12, damage: 2 },
  boss: { hp: 400, speed: 0.5, reward: 60, damage: 5 },
};

export const DEFAULT_OPTIONS = {
  theme: 'adventure',
  mode: 'classic' as TowerDefenseMode,
  aiDifficulty: 'medium' as AiDifficulty,
};
