import type { TranslationKey } from '@/shared/i18n/useTranslation';
import type { GameVariantOption } from '@/features/games/ui/GameVariantSelector';
import { SHARED_THEMES } from '@/features/games/lib/shared-themes';
import type { EnemyType, TowerDefenseTheme, TowerType } from '../types';

export interface TowerDefenseThemeOption extends GameVariantOption {
  id: TowerDefenseTheme;
  name: TranslationKey;
  description: TranslationKey;
  emoji: string;
  gradient: string;
  lightGradient: string;
}

export const TOWER_DEFENSE_THEMES: ReadonlyArray<TowerDefenseThemeOption> =
  SHARED_THEMES.map((t) => ({
    id: t.id as TowerDefenseTheme,
    name: t.nameKey as TranslationKey,
    description: t.descriptionKey as TranslationKey,
    emoji: t.emoji,
    gradient: t.gradient,
    lightGradient: `linear-gradient(90deg, #fff 0%, ${t.colors.primary} 40%, ${t.colors.accent} 80%, #fff 100%)`,
  }));

export const TOWER_GLYPH: Record<TowerType, string> = {
  arrow: '🏹',
  cannon: '💣',
  frost: '❄️',
  sniper: '🎯',
  tesla: '⚡',
};

/** Indexed like ENEMY_TYPES, because replay frames store the type as an index. */
export const ENEMY_GLYPH: readonly string[] = [
  '👾',
  '🐗',
  '🦏',
  '🐉',
  '🛡️',
  '🦇',
];

export const ENEMY_GLYPH_BY_TYPE: Record<EnemyType, string> = {
  grunt: ENEMY_GLYPH[0],
  runner: ENEMY_GLYPH[1],
  tank: ENEMY_GLYPH[2],
  boss: ENEMY_GLYPH[3],
  armored: ENEMY_GLYPH[4],
  flyer: ENEMY_GLYPH[5],
};

/** Milliseconds each simulation step stays on screen during a wave replay. */
export const REPLAY_FRAME_MS = 110;
/** Long waves play faster so a replay never drags past about 12 seconds. */
export const REPLAY_FAST_FRAME_MS = 60;
export const REPLAY_FAST_THRESHOLD = 150;

/** Playback speed multipliers offered while a wave replays. */
export const REPLAY_SPEEDS = [1, 2, 4] as const;
export type ReplaySpeed = (typeof REPLAY_SPEEDS)[number];
export const REPLAY_SPEED_STORAGE_KEY = 'arcadeum:td:replay-speed';

/** Fallback seat colors when a theme provides fewer than four player colors. */
export const FALLBACK_PLAYER_COLORS = [
  '#38bdf8',
  '#f472b6',
  '#a3e635',
  '#fbbf24',
] as const;
