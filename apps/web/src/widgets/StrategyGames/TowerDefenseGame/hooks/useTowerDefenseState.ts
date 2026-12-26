'use client';

import { useMemo } from 'react';
import { useGameSession } from '@/features/games/hooks';
import { getSessionState } from '@/features/games/lib';
import type { GameSessionSummary } from '@/shared/types/games';
import type { TowerDefenseClientState } from '../types';

interface UseTowerDefenseStateOptions {
  roomId: string;
  currentUserId: string | null;
  initialSession: GameSessionSummary | null;
}

export function useTowerDefenseState({
  roomId,
  currentUserId,
  initialSession,
}: UseTowerDefenseStateOptions) {
  const { session, actionBusy, setActionBusy, startBusy, setStartBusy } =
    useGameSession({ roomId, enabled: true, initialSession });

  const snapshot: TowerDefenseClientState | null = useMemo(
    () => getSessionState<TowerDefenseClientState>(session),
    [session],
  );

  const currentPlayerId = snapshot
    ? (snapshot.playerOrder[snapshot.currentTurnIndex] ?? null)
    : null;
  const myTurn = !!(
    currentPlayerId &&
    currentUserId &&
    currentPlayerId === currentUserId
  );
  const isGameOver = snapshot?.phase === 'game_over';
  const me = snapshot?.players.find((p) => p.playerId === currentUserId);
  /** Living players that still have to end their turn this round. */
  const pendingCount = snapshot
    ? snapshot.players.filter(
        (p) => p.alive && !snapshot.endedThisRound.includes(p.playerId),
      ).length
    : 0;

  return {
    session,
    snapshot,
    currentPlayerId,
    myTurn,
    isGameOver,
    me,
    pendingCount,
    actionBusy,
    setActionBusy,
    startBusy,
    setStartBusy,
  };
}
