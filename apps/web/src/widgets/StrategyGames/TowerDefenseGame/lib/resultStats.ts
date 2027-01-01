import type { TranslationKey } from '@/shared/i18n/useTranslation';
import type { TowerDefenseClientState } from '../types';

type Translate = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;

interface Me {
  towersBuilt: number;
  kills: number;
  goldSpent?: number;
}

/** Waves the team cleared: all of them on a win, otherwise the last finished one. */
export function wavesSurvived(snapshot: TowerDefenseClientState): number {
  return snapshot.result === 'victory' && snapshot.totalWaves > 0
    ? snapshot.totalWaves
    : Math.max(0, (snapshot.lastWave?.wave ?? 1) - 1);
}

/** Custom rows for the end-of-game modal. */
export function buildResultStats(
  snapshot: TowerDefenseClientState,
  me: Me | null | undefined,
  t: Translate,
) {
  const survived = wavesSurvived(snapshot);
  return {
    customStats: [
      {
        id: 'waves',
        label: t('games.tower_defense_v1.game.stats.waves'),
        value:
          snapshot.totalWaves > 0
            ? `${survived} / ${snapshot.totalWaves}`
            : survived,
      },
      {
        id: 'towers',
        label: t('games.tower_defense_v1.game.stats.towers'),
        value: me?.towersBuilt ?? 0,
      },
      {
        id: 'kills',
        label: t('games.tower_defense_v1.game.stats.kills'),
        value: me?.kills ?? 0,
      },
    ],
  };
}
