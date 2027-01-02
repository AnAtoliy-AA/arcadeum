import {
  DIFFICULTIES,
  MODES,
  type TowerDefenseDifficulty,
  type TowerDefenseMode,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import type { TowerDefenseTheme, TowerDefenseUiOptions } from '../types';

const isDifficulty = (v: unknown): v is TowerDefenseDifficulty =>
  typeof v === 'string' && (DIFFICULTIES as readonly string[]).includes(v);

const isMode = (v: unknown): v is TowerDefenseMode =>
  typeof v === 'string' && (MODES as readonly string[]).includes(v);

/** Reads room `gameOptions`, outputting `theme` and the legacy `variant` alias. */
export function resolveTowerDefenseOptions(
  raw: unknown,
  fallbackTheme = 'adventure',
): TowerDefenseUiOptions {
  const r = (raw ?? {}) as Partial<{
    theme: string;
    variant: string;
    mode: string;
    difficulty: string;
  }>;
  const theme = (r.theme ?? r.variant ?? fallbackTheme) as TowerDefenseTheme;
  return {
    theme,
    variant: theme,
    mode: isMode(r.mode) ? r.mode : 'classic',
    difficulty: isDifficulty(r.difficulty) ? r.difficulty : 'normal',
  };
}
