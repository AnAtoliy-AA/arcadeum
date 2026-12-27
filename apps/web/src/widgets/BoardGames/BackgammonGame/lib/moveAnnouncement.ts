import { useEffect, useMemo, useRef, useState } from 'react';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import type { BackgammonClientState } from '../types';

type TranslateFn = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;

export type BackgammonEvent =
  | { kind: 'roll'; playerId: string; dice: [number, number] }
  | {
      kind: 'move';
      playerId: string;
      /** 0-based point index, or 'bar'. */
      from: number | 'bar';
      /** 0-based point index, or 'off'. */
      to: number | 'off';
      hit: boolean;
    };

const owned = (s: BackgammonClientState, id: string, idx: number): number =>
  s.points[idx]?.playerId === id ? s.points[idx].count : 0;

/**
 * Infers what happened between two snapshots: a fresh dice roll, or exactly
 * one checker moving (point/bar to point/off, optionally hitting). Returns
 * null for anything else so a reconnect or a batch of changes stays silent.
 */
export function diffBackgammon(
  prev: BackgammonClientState,
  next: BackgammonClientState,
): BackgammonEvent | null {
  if (prev.phase !== 'move' && next.phase === 'move' && next.rolledDice) {
    const playerId = next.playerOrder[next.currentTurnIndex];
    return { kind: 'roll', playerId, dice: next.rolledDice };
  }
  for (const id of next.playerOrder) {
    let from: number | 'bar' | null = null;
    let to: number | 'off' | null = null;
    let sources = 0;
    let targets = 0;
    for (let i = 0; i < next.points.length; i++) {
      const delta = owned(next, id, i) - owned(prev, id, i);
      if (delta < 0) {
        sources -= delta;
        from = i;
      } else if (delta > 0) {
        targets += delta;
        to = i;
      }
    }
    const barDelta = (next.bar[id] ?? 0) - (prev.bar[id] ?? 0);
    const offDelta = (next.borneOff[id] ?? 0) - (prev.borneOff[id] ?? 0);
    if (barDelta < 0) {
      sources -= barDelta;
      from = 'bar';
    }
    if (offDelta > 0) {
      targets += offDelta;
      to = 'off';
    }
    if (sources === 1 && targets === 1 && from !== null && to !== null) {
      const hit = next.playerOrder.some(
        (other) =>
          other !== id && (next.bar[other] ?? 0) > (prev.bar[other] ?? 0),
      );
      return { kind: 'move', playerId: id, from, to, hit };
    }
  }
  return null;
}

/** "Point 13" numbering used by the cell labels (1-based). */
export const pointNumber = (idx: number): number => idx + 1;

export function describeBackgammonEvent(
  event: BackgammonEvent,
  resolveName: (id: string) => string,
  t: TranslateFn,
): string {
  const player = resolveName(event.playerId);
  if (event.kind === 'roll') {
    return t('games.backgammon_v1.a11y.rolled', {
      player,
      a: event.dice[0],
      b: event.dice[1],
    });
  }
  const from =
    event.from === 'bar'
      ? t('games.backgammon_v1.a11y.fromBar')
      : pointNumber(event.from);
  if (event.to === 'off') {
    return t('games.backgammon_v1.a11y.movePlayedOff', { player, from });
  }
  return t(
    event.hit
      ? 'games.backgammon_v1.a11y.movePlayedHit'
      : 'games.backgammon_v1.a11y.movePlayed',
    { player, from, to: pointNumber(event.to) },
  );
}

/** Newest roll or move as a sentence; silent on the first snapshot. */
export function useBackgammonEventAnnouncement(
  snapshot: BackgammonClientState | null,
  resolveName: (id: string) => string,
  t: TranslateFn,
): string {
  const prev = useRef<BackgammonClientState | null>(null);
  const [text, setText] = useState('');
  useEffect(() => {
    if (!snapshot) return;
    const before = prev.current;
    prev.current = snapshot;
    if (!before || before === snapshot) return;
    const event = diffBackgammon(before, snapshot);
    if (event) setText(describeBackgammonEvent(event, resolveName, t));
  }, [snapshot, resolveName, t]);
  return text;
}

/** Event sentence plus turn or result, e.g. "Bot 1 rolled 3 and 5. Your turn to move checkers". */
export function useBackgammonA11yAnnouncement({
  snapshot,
  isGameOver,
  myTurn,
  result,
  resolveName,
  t,
}: {
  snapshot: BackgammonClientState | null;
  isGameOver: boolean;
  myTurn: boolean;
  result: string | null | undefined;
  resolveName: (id: string) => string;
  t: TranslateFn;
}): string | undefined {
  const event = useBackgammonEventAnnouncement(snapshot, resolveName, t);
  return useMemo(() => {
    if (!snapshot) return undefined;
    let status: string;
    if (isGameOver) {
      const key =
        result === 'won' ? 'won' : result === 'lost' ? 'lost' : 'draw';
      status = t(`games.backgammon_v1.gameOver.${key}` as TranslationKey);
    } else if (myTurn) {
      status = t(
        snapshot.phase === 'roll'
          ? 'games.backgammon_v1.game.yourTurnToRoll'
          : 'games.backgammon_v1.game.yourTurnToMove',
      );
    } else {
      status = t(
        snapshot.phase === 'roll'
          ? 'games.backgammon_v1.game.waitingForOpponentRoll'
          : 'games.backgammon_v1.game.waitingForOpponentMove',
      );
    }
    return event ? `${event}. ${status}` : status;
  }, [snapshot, isGameOver, myTurn, result, event, t]);
}
