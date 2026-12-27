import { useEffect, useMemo, useRef, useState } from 'react';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import type { ChessClientState } from '../types';
import { getChessA11yAnnouncement } from './a11yAnnouncement';

type TranslateFn = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;

/**
 * Spoken phrase for the newest move ("Bot 1 played Nf6"), or null when the
 * history is empty.
 */
export function getChessLastMovePhrase(
  snapshot: ChessClientState | null,
  resolveName: (id: string) => string,
  t: TranslateFn,
): string | null {
  const last = snapshot?.moveHistory[snapshot.moveHistory.length - 1];
  if (!snapshot || !last) return null;
  const mover = snapshot.players.find((p) => p.color === last.piece.color);
  return t('games.chess_v1.status.movePlayed', {
    player: mover?.playerId ? resolveName(mover.playerId) : '',
    move: last.notation,
  });
}

/**
 * Returns the last-move phrase only after a move was played while the board
 * was mounted. Joining or reloading a game in progress stays silent, and
 * stepping back through history is ignored by passing the live snapshot.
 */
export function useChessMoveAnnouncement(
  liveSnapshot: ChessClientState | null,
  resolveName: (id: string) => string,
  t: TranslateFn,
): string | null {
  const seen = useRef<{ length: number; notation: string } | null>(null);
  const [phrase, setPhrase] = useState<string | null>(null);

  useEffect(() => {
    if (!liveSnapshot) return;
    const { length } = liveSnapshot.moveHistory;
    const notation = liveSnapshot.moveHistory[length - 1]?.notation ?? '';
    const previous = seen.current;
    seen.current = { length, notation };
    if (!previous || !notation) return;
    // A new move, or the server filling in the notation of an optimistic one.
    const isNew =
      length > previous.length ||
      (length === previous.length && !previous.notation);
    if (isNew) setPhrase(getChessLastMovePhrase(liveSnapshot, resolveName, t));
  }, [liveSnapshot, resolveName, t]);

  return phrase;
}

/**
 * Full live-region text: the newest move followed by the status (turn, check
 * or result), e.g. "Bot 1 played Nf6. Your turn".
 */
export function useChessA11yAnnouncement({
  snapshot,
  isGameOver,
  currentUserId,
  resolveName,
  t,
}: {
  snapshot: ChessClientState | null;
  isGameOver: boolean;
  currentUserId: string | null;
  resolveName: (id: string) => string;
  t: TranslateFn;
}): string | undefined {
  const movePhrase = useChessMoveAnnouncement(snapshot, resolveName, t);
  return useMemo(() => {
    const status = getChessA11yAnnouncement(
      snapshot,
      isGameOver,
      currentUserId,
      resolveName,
      t,
    );
    return status && movePhrase ? `${movePhrase}. ${status}` : status;
  }, [snapshot, isGameOver, currentUserId, resolveName, movePhrase, t]);
}
