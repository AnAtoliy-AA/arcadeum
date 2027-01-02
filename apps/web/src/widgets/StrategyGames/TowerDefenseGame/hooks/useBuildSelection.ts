'use client';

import { useCallback, useState } from 'react';
import { TOWER_STATS } from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import { playTdSound } from '../lib/sfx';
import type { TowerType } from '../types';

interface Options {
  canBuild: boolean;
  gold: number;
  /** Phones and tablets: a tap only marks the tile, a second tap builds. */
  confirmPlacement: boolean;
  onPlace: (type: TowerType, x: number, y: number) => void;
  onNotice: (message: string) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

export interface PendingCell {
  x: number;
  y: number;
}

/**
 * What the player is doing on the map: placing a tower type, inspecting a
 * placed tower, or (on touch devices) holding a tile waiting for confirmation.
 */
export function useBuildSelection({
  canBuild,
  gold,
  confirmPlacement,
  onPlace,
  onNotice,
  t,
}: Options) {
  const [placingType, setPlacingType] = useState<TowerType | null>(null);
  const [selectedTowerId, setSelectedTowerId] = useState<number | null>(null);
  const [pending, setPending] = useState<PendingCell | null>(null);

  // A pending placement is void the moment the viewer can no longer build.
  const activePlacing = canBuild ? placingType : null;
  const activePending = activePlacing ? pending : null;

  const clearSelection = useCallback(() => {
    setPlacingType(null);
    setSelectedTowerId(null);
    setPending(null);
  }, []);

  const build = useCallback(
    (x: number, y: number) => {
      if (!activePlacing) return;
      const cost = TOWER_STATS[activePlacing].cost;
      if (gold < cost) {
        playTdSound('error');
        onNotice(t('games.tower_defense_v1.game.notEnoughGold'));
        return;
      }
      onPlace(activePlacing, x, y);
      setPending(null);
      // Keep the type armed for quick repeat builds while gold lasts.
      if (gold - cost < cost) setPlacingType(null);
    },
    [activePlacing, gold, onPlace, onNotice, t],
  );

  const handleCellClick = useCallback(
    (x: number, y: number) => {
      if (!activePlacing) {
        setSelectedTowerId(null);
        return;
      }
      if (confirmPlacement && !(pending?.x === x && pending.y === y)) {
        setPending({ x, y });
        return;
      }
      build(x, y);
    },
    [activePlacing, confirmPlacement, pending, build],
  );

  const confirmPending = useCallback(() => {
    if (activePending) build(activePending.x, activePending.y);
  }, [activePending, build]);

  const handleTowerClick = useCallback((id: number) => {
    setPlacingType(null);
    setPending(null);
    setSelectedTowerId((prev) => (prev === id ? null : id));
  }, []);

  const handleSelectType = useCallback((type: TowerType | null) => {
    setSelectedTowerId(null);
    setPending(null);
    setPlacingType(type);
  }, []);

  return {
    activePlacing,
    pending: activePending,
    selectedTowerId,
    setSelectedTowerId,
    clearSelection,
    handleCellClick,
    confirmPending,
    cancelPending: () => setPending(null),
    handleTowerClick,
    handleSelectType,
  };
}
