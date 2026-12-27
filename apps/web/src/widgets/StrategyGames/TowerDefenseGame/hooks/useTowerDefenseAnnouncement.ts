'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { diffTowerDefense } from '../lib/announcements';
import type { TowerDefenseClientState } from '../types';

interface Options {
  snapshot: TowerDefenseClientState | null;
  myTurn: boolean;
  currentUserId: string | null;
}

/**
 * Screen-reader message for builds, wave results, turn changes and the final
 * result. Feed it to `GameWidgetContainer`'s `a11yAnnouncement`.
 */
export function useTowerDefenseAnnouncement({
  snapshot,
  myTurn,
  currentUserId,
}: Options): string {
  const { t } = useTranslation();
  const [message, setMessage] = useState('');
  const prev = useRef<TowerDefenseClientState | null>(null);
  const prevMyTurn = useRef(myTurn);
  const flip = useRef(false);

  useEffect(() => {
    if (!snapshot) return;
    const before = prev.current;
    const parts: string[] = [];
    if (before) {
      const name = (type: string) =>
        t(`games.tower_defense_v1.towers.${type as 'arrow'}.name`);
      for (const a of diffTowerDefense(before, snapshot, currentUserId)) {
        switch (a.kind) {
          case 'towerBuilt':
            parts.push(
              t('games.tower_defense_v1.game.announce.towerBuilt', {
                tower: name(a.tower.type),
                x: a.tower.x,
                y: a.tower.y,
              }),
            );
            break;
          case 'towerUpgraded':
            parts.push(
              t('games.tower_defense_v1.game.announce.towerUpgraded', {
                tower: name(a.tower.type),
                level: a.tower.level,
              }),
            );
            break;
          case 'towerSold':
            parts.push(
              t('games.tower_defense_v1.game.announce.towerSold', {
                tower: name(a.tower.type),
              }),
            );
            break;
          case 'waveResult':
            parts.push(
              t('games.tower_defense_v1.game.announce.waveResult', {
                wave: a.wave,
                killed: a.killed,
                total: a.total,
                health: a.health,
              }),
            );
            break;
          case 'won':
            parts.push(t('games.tower_defense_v1.game.announce.won'));
            break;
          case 'lost':
            parts.push(t('games.tower_defense_v1.game.announce.lost'));
            break;
        }
      }
      if (myTurn && !prevMyTurn.current && snapshot.phase !== 'game_over') {
        parts.push(t('games.tower_defense_v1.game.announce.yourTurn'));
      }
    } else if (myTurn && snapshot.phase !== 'game_over') {
      parts.push(t('games.tower_defense_v1.game.announce.yourTurn'));
    }
    prev.current = snapshot;
    prevMyTurn.current = myTurn;
    if (parts.length > 0) {
      // Zero-width toggle so identical consecutive messages are re-announced.
      flip.current = !flip.current;
      setMessage(parts.join('. ') + (flip.current ? '​' : ''));
    }
  }, [snapshot, myTurn, currentUserId, t]);

  return message;
}
