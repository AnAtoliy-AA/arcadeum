'use client';

import { memo } from 'react';
import { Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { TOWER_STATS } from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import type { TowerType } from '../types';

interface PlacementConfirmProps {
  type: TowerType;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Touch devices: confirm or cancel the tile that was just tapped. */
function PlacementConfirmImpl({
  type,
  onConfirm,
  onCancel,
}: PlacementConfirmProps) {
  const { t } = useTranslation();
  const name = t(`games.tower_defense_v1.towers.${type}.name`);
  return (
    <div
      role="group"
      aria-label={t('games.tower_defense_v1.game.confirm.label')}
      data-testid="td-confirm"
      className="grid grid-cols-2 gap-2"
    >
      <Button
        variant="primary"
        className="min-h-[48px]"
        onClick={onConfirm}
        data-testid="td-confirm-build"
      >
        {t('games.tower_defense_v1.game.confirm.build', {
          tower: name,
          cost: TOWER_STATS[type].cost,
        })}
      </Button>
      <Button
        variant="outline"
        className="min-h-[48px]"
        onClick={onCancel}
        data-testid="td-confirm-cancel"
      >
        {t('games.tower_defense_v1.game.cancelPlacing')}
      </Button>
    </div>
  );
}

export const PlacementConfirm = memo(PlacementConfirmImpl);
