import type {
  BaseGameState,
  GamePlayerState,
} from '../../base/game-engine.interface';
import type { AiDifficulty } from '../../lib/ai-difficulty';
import type {
  EnemyType,
  TargetMode,
  TowerDefenseDifficulty,
  GamePhase,
  TowerDefenseMode,
  TowerType,
} from './tower-defense.constants';

export interface TowerDefenseOptions {
  theme: string;
  /** Legacy alias of `theme`, kept for older room data. */
  variant?: string;
  mode: TowerDefenseMode;
  /** Missing on older rooms: treated as `normal`. */
  difficulty?: TowerDefenseDifficulty;
  aiDifficulty?: AiDifficulty;
}

export interface TowerDefensePlayer extends GamePlayerState {
  playerId: string;
  alive: boolean;
  gold: number;
  kills: number;
  towersBuilt: number;
  /** Gold spent on towers and upgrades (missing on older games). */
  goldSpent?: number;
}

export interface Tower {
  id: number;
  ownerId: string;
  type: TowerType;
  level: number;
  x: number;
  y: number;
  /** Total gold spent on this tower (drives the sell refund). */
  invested: number;
  /** Which enemy the tower prefers; missing means `first`. */
  target?: TargetMode;
}

export interface WaveReport {
  wave: number;
  /** Towers as they stood when the wave started; clients replay from this. */
  towers: Tower[];
  playerCount: number;
  mode: TowerDefenseMode;
  /** Ruleset the wave was simulated with; missing means the original rules. */
  rules?: number;
  difficulty?: TowerDefenseDifficulty;
  enemiesTotal: number;
  killed: number;
  leaked: number;
  baseDamage: number;
  goldEarned: Record<string, number>;
  killsByPlayer: Record<string, number>;
  /** Gold every living player receives for clearing the wave. */
  clearBonus: number;
}

export type TowerDefenseResult = 'victory' | 'defeat';

export interface TowerDefenseState extends BaseGameState {
  phase: GamePhase;
  options: TowerDefenseOptions;
  players: TowerDefensePlayer[];
  /** Player ids in seating order. */
  playerOrder: string[];
  currentTurnIndex: number;
  /** Who opened the current build round; rotates after each wave. */
  roundStarterIndex: number;
  /** Ids of players that already ended their turn this round. */
  endedThisRound: string[];
  /** The wave that will run next (1-based). */
  wave: number;
  totalWaves: number;
  baseHealth: number;
  maxBaseHealth: number;
  towers: Tower[];
  nextTowerId: number;
  lastWave: WaveReport | null;
  result: TowerDefenseResult | null;
  /** Total enemies defeated this game (missing on older games). */
  enemiesDefeated?: number;
}

export interface PlaceTowerPayload {
  type: TowerType;
  x: number;
  y: number;
}

export interface TowerIdPayload {
  towerId: number;
}

export interface SetTargetPayload {
  towerId: number;
  target: TargetMode;
}

export interface InitializeConfig {
  options?: Partial<TowerDefenseOptions>;
}

/** One enemy in a replay frame: [id, enemyTypeIndex, pathIndex, hp, maxHp]. */
export type FrameEnemy = [number, number, number, number, number];

export interface WaveFrame {
  step: number;
  enemies: FrameEnemy[];
  /** [towerId, enemyId] pairs that fired this step. */
  shots: Array<[number, number]>;
}

export interface WaveSimulation {
  frames: WaveFrame[];
  enemiesTotal: number;
  killed: number;
  leaked: number;
  baseDamage: number;
  goldEarned: Record<string, number>;
  killsByPlayer: Record<string, number>;
}

export type { EnemyType };
