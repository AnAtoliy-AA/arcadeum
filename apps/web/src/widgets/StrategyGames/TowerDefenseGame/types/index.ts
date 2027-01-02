import type { BaseGameWidgetProps } from '@/features/games/types/base';
import type { ChatLogEntry } from '@/widgets/GameChat';
import type {
  TowerDefenseDifficulty,
  TowerDefenseMode,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import type { TowerDefenseState } from '@arcadeum/games-core/games/tower-defense/tower-defense.types';

export type TowerDefenseGameProps = BaseGameWidgetProps;

export type {
  Tower,
  WaveFrame,
  WaveReport,
  PlaceTowerPayload,
  TowerDefensePlayer,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.types';
export type {
  EnemyType,
  TargetMode,
  TowerDefenseDifficulty,
  TowerDefenseMode,
  TowerType,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';

/** Engine state, with logs typed for the shared chat panel. */
export type TowerDefenseClientState = TowerDefenseState & {
  logs: ChatLogEntry[];
};

export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 4;

export const TOWER_DEFENSE_THEME_IDS = [
  'cyberpunk',
  'underwater',
  'crime',
  'horror',
  'adventure',
  'high-altitude-hike',
  'galaxy',
  'fantasy',
  'western',
  'egypt',
  'steampunk',
  'zen',
] as const;
export type TowerDefenseTheme = (typeof TOWER_DEFENSE_THEME_IDS)[number];

export interface TowerDefenseUiOptions {
  theme: TowerDefenseTheme;
  /** Legacy alias of `theme`, kept for older room data. */
  variant: TowerDefenseTheme;
  mode: TowerDefenseMode;
  difficulty: TowerDefenseDifficulty;
}
