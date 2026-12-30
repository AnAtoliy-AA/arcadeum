'use client';

import { memo } from 'react';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import {
  TOWER_STATS,
  TOWER_TYPES,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import { TOWER_GLYPH } from '../lib/constants';
import type { TowerType } from '../types';

interface TowerPaletteProps {
  gold: number;
  /** False when it is not the viewer's turn: towers cannot be picked. */
  canBuild: boolean;
  selected: TowerType | null;
  onSelect: (type: TowerType | null) => void;
}

function TowerPaletteImpl({
  gold,
  canBuild,
  selected,
  onSelect,
}: TowerPaletteProps) {
  const { t } = useTranslation();
  return (
    <div
      role="group"
      aria-label={t('games.tower_defense_v1.game.pickTower')}
      data-testid="td-palette"
      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {TOWER_TYPES.map((type) => {
        const stats = TOWER_STATS[type];
        const affordable = gold >= stats.cost;
        const isSelected = selected === type;
        return (
          <button
            key={type}
            type="button"
            aria-pressed={isSelected}
            disabled={!canBuild}
            data-testid={`td-palette-${type}`}
            title={t(`games.tower_defense_v1.towers.${type}.description`)}
            onClick={() => onSelect(isSelected ? null : type)}
            className={cx(
              'flex min-h-[56px] items-center gap-2 rounded-xl border px-3 py-2 text-left transition',
              'border-[var(--glassBorder)] bg-[var(--backgroundHover)]',
              'hover:border-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
              isSelected &&
                'border-[var(--primary)] ring-2 ring-[var(--primary)]',
              !affordable && canBuild && 'opacity-70',
            )}
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              {TOWER_GLYPH[type]}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold text-[var(--color)]">
                {t(`games.tower_defense_v1.towers.${type}.name`)}
              </span>
              <span
                className={cx(
                  'text-xs font-bold',
                  affordable
                    ? 'text-[var(--td-gold,#facc15)]'
                    : 'text-[var(--error,#ef4444)]',
                )}
              >
                {stats.cost}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export const TowerPalette = memo(TowerPaletteImpl);
