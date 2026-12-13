'use client';

import React, { useEffect, useMemo } from 'react';
import type { PetSpecies } from '@arcadeum/games-core';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useArcadePetStore } from '../store/useArcadePetStore';
import { usePathname } from 'next/navigation';
import { useGameStore } from '@/features/games/store/gameStore';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { ArcadePetWalkingSprite } from './ArcadePetWalkingSprite';
import { ArcadePetHomeBooth } from './ArcadePetHomeBooth';
import { usePetStageSimulation } from '../lib/usePetStageSimulation';
import { selectVisitingOpponent } from '../lib/arcade-pet-opponent';
import styles from './arcade-pet-companion.module.scss';

const COL_CLASSES = [
  styles.col0,
  styles.col1,
  styles.col2,
  styles.col3,
  styles.col4,
  styles.col5,
  styles.col6,
  styles.col7,
  styles.col8,
  styles.col9,
];

const ROW_CLASSES = [
  styles.row0,
  styles.row1,
  styles.row2,
  styles.row3,
  styles.row4,
  styles.row5,
  styles.row6,
  styles.row7,
];

export function ArcadePetSocialStage({
  currentUserId,
  onOpenCare,
}: {
  currentUserId?: string;
  onOpenCare: () => void;
}) {
  const { t } = useTranslation();
  const { snapshot } = useSessionTokens();
  const effectiveUserId = currentUserId || snapshot.userId;
  const localPet = useArcadePetStore((s) => s.pet);
  const isAtHome = useArcadePetStore((s) => s.isAtHome);
  const setAtHome = useArcadePetStore((s) => s.setAtHome);
  const toggleHome = useArcadePetStore((s) => s.toggleHome);
  const wakeNotice = useArcadePetStore((s) => s.wakeNotice);
  const clearWakeNotice = useArcadePetStore((s) => s.clearWakeNotice);
  const pets = useArcadePetStore((s) => s.pets);
  const homeCapacity = useArcadePetStore((s) => s.homeCapacity);
  const upgradeHome = useArcadePetStore((s) => s.upgradeHome);
  const room = useGameStore((s) => s.room);
  const pathname = usePathname();

  // The store keeps the last room after its socket disconnects, so gate the
  // visiting pet on game state + current route (see arcade-pet-opponent.ts).
  const otherPlayer = useMemo(
    () => selectVisitingOpponent({ room, viewerId: effectiveUserId, pathname }),
    [room, effectiveUserId, pathname],
  );

  const hasFriend = Boolean(otherPlayer);

  const localSpecies: PetSpecies =
    localPet?.stage === 'egg' ? 'blob' : (localPet?.species ?? 'cyber_cat');
  const remoteSpecies: PetSpecies =
    otherPlayer?.displayName?.length && otherPlayer.displayName.length % 2 === 0
      ? 'cyber_cat'
      : 'dragon';

  useEffect(() => {
    if (!wakeNotice) return;
    const timer = setTimeout(clearWakeNotice, 3500);
    return () => clearTimeout(timer);
  }, [wakeNotice, clearWakeNotice]);

  const { sim, handleOpenDoor, handleLocalClick, handleRemoteClick } =
    usePetStageSimulation({
      localSpecies,
      remoteSpecies,
      isAtHome,
      hasFriend,
      setAtHome,
      onOpenCare,
    });

  if (!localPet) return null;

  const localColClass = COL_CLASSES[sim.localCol] ?? styles.col2;
  const localRowClass = ROW_CLASSES[sim.localRow] ?? styles.row1;

  const remoteColClass = COL_CLASSES[sim.remoteCol] ?? styles.col5;
  const remoteRowClass = ROW_CLASSES[sim.remoteRow] ?? styles.row2;

  const isKnocked =
    hasFriend && isAtHome && sim.remoteCol === 7 && sim.remoteRow === 1;
  const knockerName = otherPlayer?.displayName
    ? t('arcadePetCompanion.opponentPetOf', { name: otherPlayer.displayName })
    : t('arcadePetCompanion.opponentPet');
  const hasRemotePet = hasFriend;

  return (
    <div
      className={styles.stageContainer}
      data-testid="arcade-pet-social-stage"
    >
      <div className={styles.petTrack}>
        {wakeNotice && (
          <div
            role="status"
            data-testid="arcade-pet-wake-notice"
            className="pointer-events-none fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[var(--glassBorderStrong)] bg-[var(--glassBg)] px-3 py-1.5 text-xs font-semibold text-[var(--color)] shadow-lg backdrop-blur-md"
          >
            {t('arcadePetCompanion.wokeUp', { name: wakeNotice })}
          </div>
        )}
        {isAtHome && (
          <ArcadePetHomeBooth
            isAtHome={isAtHome}
            onToggleHome={toggleHome}
            localPetName={
              localPet.stage === 'egg'
                ? t('arcadePetCompanion.mysteryEgg')
                : localPet.name
            }
            localPetSpecies={localSpecies}
            localPetTheme={localPet.theme}
            localPetStage={localPet.stage}
            pets={pets}
            homeCapacity={homeCapacity}
            onUpgradeHome={upgradeHome}
            isKnocked={isKnocked}
            knockerName={knockerName}
            onOpenDoor={handleOpenDoor}
          />
        )}

        {!isAtHome && (
          <div
            data-testid="arcade-pet-local-screen-pet"
            onClick={handleLocalClick}
            className={`${styles.petEntity} ${localColClass} ${localRowClass}`}
          >
            {sim.localEmote && (
              <div
                className={`mb-1 px-2 py-0.5 rounded-full bg-black/85 border border-emerald-500/60 text-xs shadow-md ${styles.floatingEmote}`}
              >
                <span>{sim.localEmote}</span>
              </div>
            )}

            <div
              className={
                sim.localDir === 'left'
                  ? styles.spriteDirectionLeft
                  : styles.spriteDirectionRight
              }
            >
              <ArcadePetWalkingSprite
                species={localSpecies}
                state={sim.localState}
                theme={localPet.theme}
                stage={localPet.stage}
              />
            </div>

            <span className="mt-1 px-2 py-0.5 rounded-full bg-neutral-900/90 border border-emerald-400/50 text-xs font-semibold text-emerald-300 pointer-events-none select-none">
              {localPet.stage === 'egg'
                ? t('arcadePetCompanion.mysteryEgg')
                : localPet.name}
            </span>
          </div>
        )}

        {hasRemotePet && (
          <div
            data-testid="arcade-pet-remote-screen-pet"
            onClick={handleRemoteClick}
            className={`${styles.petEntity} ${remoteColClass} ${remoteRowClass}`}
          >
            {sim.remoteEmote && (
              <div
                className={`mb-1 px-2 py-0.5 rounded-full bg-black/85 border border-indigo-500/60 text-xs shadow-md ${styles.floatingEmote}`}
              >
                <span>{sim.remoteEmote}</span>
              </div>
            )}

            <div
              className={
                sim.remoteDir === 'left'
                  ? styles.spriteDirectionLeft
                  : styles.spriteDirectionRight
              }
            >
              <ArcadePetWalkingSprite
                species={remoteSpecies}
                state={sim.remoteState}
                theme="galaxy"
              />
            </div>

            <span className="mt-1 px-2 py-0.5 rounded-full bg-neutral-900/90 border border-indigo-400/50 text-xs font-semibold text-indigo-300 pointer-events-none select-none">
              {t('arcadePetCompanion.opponentPetOf', {
                name:
                  otherPlayer?.displayName ??
                  t('arcadePetCompanion.a11y.neighbor'),
              })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
