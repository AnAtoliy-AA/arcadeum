import { SHARED_THEMES } from '@/features/games/lib/shared-themes';

export interface TowerDefenseThemeMeta {
  id: string;
  name: string;
  desc: string;
  color: string;
}

export const TOWER_DEFENSE_THEMES: TowerDefenseThemeMeta[] =
  SHARED_THEMES.filter((t) => t.id !== 'random').map((t) => ({
    id: t.id,
    name: t.id.charAt(0).toUpperCase() + t.id.slice(1).replace(/-/g, ' '),
    desc: t.descriptionKey,
    color: t.colors.primary,
  }));

export function findTowerDefenseTheme(
  id: string | undefined,
): TowerDefenseThemeMeta {
  return (
    TOWER_DEFENSE_THEMES.find((t) => t.id === id) ?? TOWER_DEFENSE_THEMES[0]
  );
}
