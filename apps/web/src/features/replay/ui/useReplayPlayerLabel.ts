'use client';

import { useCallback, useMemo } from 'react';
import { useActorLabel } from '@/features/activity/ui/ActivityActor';
import type { ReplayDetail } from '../lib/types';
import { replayPlayerViews } from '../lib/replayPlayers';

/** Display label for a player id of this replay (localized fallbacks). */
export function useReplayPlayerLabel(replay: ReplayDetail) {
  const actorLabel = useActorLabel();
  const views = useMemo(() => replayPlayerViews(replay), [replay]);
  return useCallback(
    (playerId: string | null): string => {
      const view = views.find((v) => v.id === playerId);
      if (view) return actorLabel(view.actor);
      return actorLabel({
        kind: playerId?.startsWith('bot-') ? 'bot' : 'hidden',
        name: null,
        profileId: null,
        avatarId: null,
        frameId: null,
        role: null,
      });
    },
    [views, actorLabel],
  );
}
