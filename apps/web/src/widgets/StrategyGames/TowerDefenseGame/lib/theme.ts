import {
  getThemeById,
  SHARED_THEMES,
} from '@/features/games/lib/shared-themes';
import { sharedThemeToTowerDefense } from './theme-adapter';

export interface TowerDefenseThemeTokens {
  background: string;
  boardBackground: string;
  grass: string;
  grassAlt: string;
  path: string;
  pathEdge: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  highlight: string;
  glow: string;
  danger: string;
  success: string;
  gold: string;
  /** One color per seat, used to tell whose tower is whose. */
  playerColors: string[];
  bgImage?: string;
}

const DEFAULT_THEME = sharedThemeToTowerDefense(SHARED_THEMES[0]);

export function getTowerDefenseTheme(
  variant?: string,
): TowerDefenseThemeTokens {
  if (!variant) return DEFAULT_THEME;
  const shared = getThemeById(variant);
  return shared ? sharedThemeToTowerDefense(shared) : DEFAULT_THEME;
}

/** Scoped CSS custom properties; stylesheets only ever consume `var(--td-*)`. */
export function towerDefenseVars(
  theme: TowerDefenseThemeTokens,
): Record<string, string> {
  return {
    '--td-grass': theme.grass,
    '--td-grass-alt': theme.grassAlt,
    '--td-path': theme.path,
    '--td-path-edge': theme.pathEdge,
    '--td-border': theme.border,
    '--td-text': theme.text,
    '--td-muted': theme.textMuted,
    '--td-accent': theme.accent,
    '--td-highlight': theme.highlight,
    '--td-glow': theme.glow,
    '--td-danger': theme.danger,
    '--td-success': theme.success,
    '--td-gold': theme.gold,
    '--td-board': theme.boardBackground,
  };
}
