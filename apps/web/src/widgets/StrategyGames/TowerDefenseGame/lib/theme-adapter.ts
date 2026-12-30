import type { GameTheme } from '@/features/games/lib/shared-themes';
import type { TowerDefenseThemeTokens } from './theme';
import { FALLBACK_PLAYER_COLORS } from './constants';

function rgb(hex: string): string {
  const clean = hex.replace('#', '');
  const value =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = Number.parseInt(value, 16);
  if (Number.isNaN(num)) return '99, 102, 241';
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

export function sharedThemeToTowerDefense(
  theme: GameTheme,
): TowerDefenseThemeTokens {
  const palette = theme.colors.playerPalette;
  return {
    background: `linear-gradient(135deg, ${theme.colors.background} 0%, ${theme.colors.surface} 100%)`,
    boardBackground: `rgba(${rgb(theme.colors.surface)}, 0.9)`,
    grass: `rgba(${rgb(theme.colors.primary)}, 0.16)`,
    grassAlt: `rgba(${rgb(theme.colors.primary)}, 0.24)`,
    path: `rgba(${rgb(theme.colors.muted)}, 0.55)`,
    pathEdge: theme.colors.border,
    border: theme.colors.border,
    text: theme.colors.text,
    textMuted: theme.colors.textSecondary,
    accent: theme.colors.accent,
    highlight: theme.colors.highlight,
    glow: `rgba(${rgb(theme.colors.glow)}, 0.35)`,
    danger: '#ef4444',
    success: '#22c55e',
    gold: '#facc15',
    playerColors: [0, 1, 2, 3].map(
      (i) => palette[i] ?? FALLBACK_PLAYER_COLORS[i],
    ),
    bgImage: theme.bgImage,
  };
}
