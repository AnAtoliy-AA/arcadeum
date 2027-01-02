'use client';

import { useCallback } from 'react';
import { gameSocket } from '@/shared/lib/socket';
import type { TargetMode, TowerType } from '../types';

interface UseTowerDefenseActionsOptions {
  roomId: string;
  userId: string | null;
  onActionStart?: (action: string) => void;
}

/** Event names must match the BE gateway's `@SubscribeMessage` strings exactly. */
export function useTowerDefenseActions({
  roomId,
  userId,
  onActionStart,
}: UseTowerDefenseActionsOptions) {
  const startSession = useCallback(
    (startOptions?: { withBots?: boolean; botCount?: number }) => {
      if (!userId) return;
      onActionStart?.('start');
      gameSocket.emit('towerDefense.session.start', {
        roomId,
        userId,
        withBots: startOptions?.withBots,
        botCount: startOptions?.botCount,
      });
    },
    [roomId, userId, onActionStart],
  );

  const placeTower = useCallback(
    (type: TowerType, x: number, y: number) => {
      if (!userId) return;
      onActionStart?.('place_tower');
      gameSocket.emit('towerDefense.session.place_tower', {
        roomId,
        userId,
        type,
        x,
        y,
      });
    },
    [roomId, userId, onActionStart],
  );

  const upgradeTower = useCallback(
    (towerId: number) => {
      if (!userId) return;
      onActionStart?.('upgrade_tower');
      gameSocket.emit('towerDefense.session.upgrade_tower', {
        roomId,
        userId,
        towerId,
      });
    },
    [roomId, userId, onActionStart],
  );

  const sellTower = useCallback(
    (towerId: number) => {
      if (!userId) return;
      onActionStart?.('sell_tower');
      gameSocket.emit('towerDefense.session.sell_tower', {
        roomId,
        userId,
        towerId,
      });
    },
    [roomId, userId, onActionStart],
  );

  const setTarget = useCallback(
    (towerId: number, target: TargetMode) => {
      if (!userId) return;
      onActionStart?.('set_target');
      gameSocket.emit('towerDefense.session.set_target', {
        roomId,
        userId,
        towerId,
        target,
      });
    },
    [roomId, userId, onActionStart],
  );

  const endTurn = useCallback(() => {
    if (!userId) return;
    onActionStart?.('end_turn');
    gameSocket.emit('towerDefense.session.end_turn', { roomId, userId });
  }, [roomId, userId, onActionStart]);

  const forfeit = useCallback(() => {
    if (!userId) return;
    onActionStart?.('forfeit');
    gameSocket.emit('towerDefense.session.forfeit', { roomId, userId });
  }, [roomId, userId, onActionStart]);

  return {
    startSession,
    placeTower,
    upgradeTower,
    sellTower,
    setTarget,
    endTurn,
    forfeit,
  };
}
