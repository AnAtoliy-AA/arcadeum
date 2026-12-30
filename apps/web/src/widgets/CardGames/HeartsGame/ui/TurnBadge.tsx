'use client';

import { memo } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { cx } from '@arcadeum/ui/utils/cx';
import type { GameRoomMemberSummary } from '@/shared/types/games';
import { InGameAvatar } from '@/features/games/ui/InGameAvatar';
import type { PassDirection } from '../types';
import { PASS_DIRECTION_LABELS } from '../lib/constants';

interface TurnBadgeProps {
  currentEntryId: string | null;
  myTurn: boolean;
  phase: string;
  passDirection?: PassDirection;
  members?: GameRoomMemberSummary[];
}

export const TurnBadge = memo(function TurnBadge({
  currentEntryId,
  myTurn,
  phase,
  passDirection,
  members,
}: TurnBadgeProps) {
  const { t } = useTranslation();

  const getPlayerName = (playerId: string | null) => {
    if (!playerId) return '';
    return (
      members?.find((m) => m.id === playerId)?.displayName ??
      playerId.slice(0, 8)
    );
  };

  let label: string;
  if (phase === 'passing') {
    const dirKey = passDirection ? PASS_DIRECTION_LABELS[passDirection] : null;
    label = dirKey ? t(dirKey) : t('games.hearts_v1.game.passingPhase');
  } else if (phase === 'game_over') {
    label = t('games.hearts_v1.game.gameOver');
  } else if (myTurn) {
    label = t('games.hearts_v1.game.yourTurn');
  } else if (currentEntryId) {
    label = t('games.hearts_v1.game.playerTurn', {
      player: getPlayerName(currentEntryId),
    });
  } else {
    label = t('games.hearts_v1.game.waitingForOpponent');
  }

  const showAvatar = !!currentEntryId && phase !== 'game_over';

  return (
    <div className="flex items-center justify-center">
      <div
        data-testid="hearts-turn-badge"
        className={cx(
          'inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium shadow-sm backdrop-blur-sm transition-all',
          myTurn
            ? 'animate-pulse border-transparent bg-[var(--primary)] text-[var(--primaryText)]'
            : 'border-[var(--glassBorder)] bg-[var(--glassBg)] text-[var(--foreground)]',
        )}
      >
        {showAvatar && (
          <InGameAvatar
            playerId={currentEntryId}
            name={getPlayerName(currentEntryId)}
            size="icon"
            data-testid="hearts-turn-avatar"
          />
        )}
        <span
          aria-hidden="true"
          className={
            myTurn ? 'text-[var(--primaryFg)]' : 'text-[var(--heartColor)]'
          }
        >
          ♥
        </span>
        {label}
      </div>
    </div>
  );
});
