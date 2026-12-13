'use client';

import { createGameThemeContext } from '@/features/games/lib/createGameThemeContext';
import { getTowerDefenseTheme, type TowerDefenseThemeTokens } from './theme';

export const {
  Provider: TowerDefenseThemeProvider,
  useTheme: useTowerDefenseTheme,
} = createGameThemeContext<TowerDefenseThemeTokens>(
  getTowerDefenseTheme,
  'adventure',
);
