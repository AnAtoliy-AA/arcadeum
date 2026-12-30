'use client';

import { memo } from 'react';
import { Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import {
  MAX_TOWER_LEVEL,
  TOWER_STATS,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import { towerDamage } from '@arcadeum/games-core/games/tower-defense/tower-defense.sim';
import {
  sellValue,
  upgradeCost,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.validators';
import { TOWER_GLYPH } from '../lib/constants';
import type { Tower } from '../types';

interface TowerInfoPanelProps {
  tower: Tower;
  ownerName: string;
  /** True when the viewer owns the tower and it is their turn. */
  canManage: boolean;
  isOwner: boolean;
  gold: number;
  onUpgrade: () => void;
  onSell: () => void;
  onClose: () => void;
}

function TowerInfoPanelImpl({
  tower,
  ownerName,
  canManage,
  isOwner,
  gold,
  onUpgrade,
  onSell,
  onClose,
}: TowerInfoPanelProps) {
  const { t } = useTranslation();
  const stats = TOWER_STATS[tower.type];
  const maxed = tower.level >= MAX_TOWER_LEVEL;
  const cost = upgradeCost(tower);
  return (
    <div
      data-testid="td-tower-info"
      className="flex flex-col gap-3 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="text-3xl leading-none">
            {TOWER_GLYPH[tower.type]}
          </span>
          <div className="flex flex-col">
            <span className="font-semibold text-[var(--color)]">
              {t(`games.tower_defense_v1.towers.${tower.type}.name`)}
              {' · '}
              {maxed
                ? t('games.tower_defense_v1.game.info.maxLevel')
                : t('games.tower_defense_v1.game.info.level', {
                    level: tower.level,
                  })}
            </span>
            <span className="text-xs text-[var(--textMuted)]">
              {t('games.tower_defense_v1.game.info.owner', { name: ownerName })}
            </span>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          {t('games.tower_defense_v1.game.info.close')}
        </Button>
      </div>

      <dl className="grid grid-cols-3 gap-2 text-center text-xs">
        <div>
          <dt className="text-[var(--textMuted)]">
            {t('games.tower_defense_v1.game.info.damage')}
          </dt>
          <dd className="font-bold text-[var(--color)]">
            {towerDamage(tower)}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--textMuted)]">
            {t('games.tower_defense_v1.game.info.range')}
          </dt>
          <dd className="font-bold text-[var(--color)]">{stats.range}</dd>
        </div>
        <div>
          <dt className="text-[var(--textMuted)]">
            {t('games.tower_defense_v1.game.info.rate')}
          </dt>
          <dd className="font-bold text-[var(--color)]">
            {t('games.tower_defense_v1.game.info.rateValue', {
              steps: stats.cooldown,
            })}
          </dd>
        </div>
      </dl>

      {isOwner ? (
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="primary"
            size="sm"
            disabled={!canManage || maxed || gold < cost}
            onClick={onUpgrade}
            data-testid="td-upgrade"
          >
            {maxed
              ? t('games.tower_defense_v1.game.info.maxLevel')
              : t('games.tower_defense_v1.game.info.upgrade', { cost })}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!canManage}
            onClick={onSell}
            data-testid="td-sell"
          >
            {t('games.tower_defense_v1.game.info.sell', {
              gold: sellValue(tower),
            })}
          </Button>
        </div>
      ) : (
        <p className="text-xs text-[var(--textMuted)]">
          {t('games.tower_defense_v1.game.info.ownOnly')}
        </p>
      )}
    </div>
  );
}

export const TowerInfoPanel = memo(TowerInfoPanelImpl);
