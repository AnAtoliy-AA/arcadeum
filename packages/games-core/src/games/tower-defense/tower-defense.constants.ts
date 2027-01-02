import type { AiDifficulty } from '../../lib/ai-difficulty';

export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 4;

/** Gameplay rule presets: how many waves must be survived. */
export const MODES = ['quick', 'classic', 'marathon', 'endless'] as const;
export type TowerDefenseMode = (typeof MODES)[number];

export const WAVES_BY_MODE: Record<TowerDefenseMode, number> = {
  quick: 6,
  classic: 12,
  marathon: 20,
  /** 0 = no last wave: play until the base falls. */
  endless: 0,
};

/** Endless runs count as a win once this many waves were survived. */
export const ENDLESS_WIN_WAVES = 10;

export const DIFFICULTIES = ['easy', 'normal', 'hard'] as const;
export type TowerDefenseDifficulty = (typeof DIFFICULTIES)[number];

export interface DifficultySettings {
  startGold: number;
  baseHealth: number;
  /** Multiplier on enemy hit points. */
  hpScale: number;
}

/** `normal` keeps the original balance exactly. */
export const DIFFICULTY_SETTINGS: Record<
  TowerDefenseDifficulty,
  DifficultySettings
> = {
  easy: { startGold: 150, baseHealth: 25, hpScale: 0.8 },
  normal: { startGold: 120, baseHealth: 20, hpScale: 1 },
  hard: { startGold: 110, baseHealth: 16, hpScale: 1.15 },
};

/**
 * Ruleset of a resolved wave. Reports without `rules` come from before
 * armored/flying enemies, tesla towers and targeting existed; they replay
 * with the original rules so old games and replays stay consistent.
 */
export const RULES_VERSION = 2;

export const TARGET_MODES = ['first', 'last', 'strongest', 'closest'] as const;
export type TargetMode = (typeof TARGET_MODES)[number];
export const DEFAULT_TARGET_MODE: TargetMode = 'first';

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

export const TOWER_TYPES = [
  'arrow',
  'cannon',
  'frost',
  'sniper',
  'tesla',
] as const;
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
  /** Extra enemies a shot jumps to (0 = none). */
  chain: number;
  /** Ground-only towers cannot target flying enemies. */
  groundOnly: boolean;
}

export const TOWER_STATS: Record<TowerType, TowerStats> = {
  arrow: {
    cost: 40,
    range: 2,
    damage: 8,
    cooldown: 1,
    splash: 0,
    slow: 0,
    chain: 0,
    groundOnly: false,
  },
  cannon: {
    cost: 75,
    range: 2,
    damage: 22,
    cooldown: 2,
    splash: 1,
    slow: 0,
    chain: 0,
    groundOnly: true,
  },
  frost: {
    cost: 60,
    range: 2,
    damage: 3,
    cooldown: 1,
    splash: 0,
    slow: 3,
    chain: 0,
    groundOnly: false,
  },
  sniper: {
    cost: 100,
    range: 4,
    damage: 45,
    cooldown: 3,
    splash: 0,
    slow: 0,
    chain: 0,
    groundOnly: false,
  },
  tesla: {
    cost: 90,
    range: 2,
    damage: 14,
    cooldown: 2,
    splash: 0,
    slow: 0,
    chain: 2,
    groundOnly: false,
  },
};

/** Damage multiplier per level above 1. */
export const LEVEL_DAMAGE_BONUS = 0.6;

export const ENEMY_TYPES = [
  'grunt',
  'runner',
  'tank',
  'boss',
  'armored',
  'flyer',
] as const;
export type EnemyType = (typeof ENEMY_TYPES)[number];

export interface EnemyStats {
  hp: number;
  /** Path cells per step (fractions accumulate). */
  speed: number;
  /** Gold paid to the owner of the tower that lands the kill. */
  reward: number;
  /** Base health lost if it reaches the end. */
  damage: number;
  /** Flat damage removed from every hit (a hit always deals at least 1). */
  armor: number;
  /** Flying enemies cannot be hit by ground-only towers. */
  flying: boolean;
}

export const ENEMY_STATS: Record<EnemyType, EnemyStats> = {
  grunt: { hp: 30, speed: 1, reward: 5, damage: 1, armor: 0, flying: false },
  runner: { hp: 18, speed: 2, reward: 6, damage: 1, armor: 0, flying: false },
  tank: { hp: 90, speed: 0.75, reward: 12, damage: 2, armor: 0, flying: false },
  boss: { hp: 400, speed: 0.5, reward: 60, damage: 5, armor: 0, flying: false },
  armored: {
    hp: 70,
    speed: 0.75,
    reward: 10,
    damage: 2,
    armor: 5,
    flying: false,
  },
  flyer: { hp: 16, speed: 2, reward: 7, damage: 1, armor: 0, flying: true },
};

export const DEFAULT_OPTIONS = {
  theme: 'adventure',
  mode: 'classic' as TowerDefenseMode,
  difficulty: 'normal' as TowerDefenseDifficulty,
  aiDifficulty: 'medium' as AiDifficulty,
};
