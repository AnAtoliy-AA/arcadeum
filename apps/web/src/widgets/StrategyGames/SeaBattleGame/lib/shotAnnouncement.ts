import { useEffect, useMemo, useRef, useState } from 'react';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import { CELL_STATE, type SeaBattleSnapshot } from '../types';

type TranslateFn = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;

export interface ShotChange {
  playerId: string;
  /** Cells that turned into a hit or a miss since the previous snapshot. */
  shots: { row: number; col: number; hit: boolean }[];
  /** Ships of this player that sank since the previous snapshot. */
  newlySunk: number;
}

/** Column letter + 1-based row, matching the cell labels ("c4"). */
export function seaCellName(row: number, col: number): string {
  return `${String.fromCharCode(97 + col)}${row + 1}`;
}

/** Compares two snapshots and lists what changed on each player's board. */
export function diffSeaBattle(
  prev: SeaBattleSnapshot,
  next: SeaBattleSnapshot,
): ShotChange[] {
  const changes: ShotChange[] = [];
  for (const player of next.players) {
    const before = prev.players.find((p) => p.playerId === player.playerId);
    if (!before) continue;
    const shots: ShotChange['shots'] = [];
    player.board.forEach((r, row) =>
      r.forEach((state, col) => {
        const was = before.board[row]?.[col];
        const isShot = state === CELL_STATE.HIT || state === CELL_STATE.MISS;
        const wasShot = was === CELL_STATE.HIT || was === CELL_STATE.MISS;
        if (isShot && !wasShot) {
          shots.push({ row, col, hit: state === CELL_STATE.HIT });
        }
      }),
    );
    const sunkNow = player.ships.filter((s) => s.sunk).length;
    const sunkBefore = before.ships.filter((s) => s.sunk).length;
    const newlySunk = Math.max(0, sunkNow - sunkBefore);
    if (shots.length || newlySunk) {
      changes.push({ playerId: player.playerId, shots, newlySunk });
    }
  }
  return changes;
}

/** One localized sentence for the first change, or '' when nothing happened. */
export function describeShotChanges(
  changes: ShotChange[],
  resolveName: (id: string) => string,
  t: TranslateFn,
): string {
  const change = changes[0];
  if (!change) return '';
  const player = resolveName(change.playerId);
  const parts: string[] = [];
  if (change.shots.length === 1) {
    const [shot] = change.shots;
    parts.push(
      t('games.sea_battle_v1.a11y.shot', {
        cell: seaCellName(shot.row, shot.col),
        player,
        result: t(
          shot.hit
            ? 'games.sea_battle_v1.a11y.hit'
            : 'games.sea_battle_v1.a11y.miss',
        ),
      }),
    );
  } else if (change.shots.length > 1) {
    parts.push(
      t('games.sea_battle_v1.a11y.shots', {
        count: change.shots.length,
        player,
      }),
    );
  }
  if (change.newlySunk > 0) {
    parts.push(t('games.sea_battle_v1.a11y.sunkShip', { player }));
  }
  return parts.join('. ');
}

/**
 * Live-region text: what just happened on the boards, then the turn status
 * ("Shot at c4 on Bot 1's board: hit. Your turn"). Silent on the first
 * snapshot so joining a game in progress says nothing extra.
 */
export function useSeaBattleA11yAnnouncement(
  snapshot: SeaBattleSnapshot | null | undefined,
  status: string,
  resolveName: (id: string) => string,
  t: TranslateFn,
): string {
  const prev = useRef<SeaBattleSnapshot | null>(null);
  const [event, setEvent] = useState('');
  useEffect(() => {
    if (!snapshot) return;
    const before = prev.current;
    prev.current = snapshot;
    if (!before || before === snapshot) return;
    const text = describeShotChanges(
      diffSeaBattle(before, snapshot),
      resolveName,
      t,
    );
    if (text) setEvent(text);
  }, [snapshot, resolveName, t]);
  return useMemo(
    () => (event && status ? `${event}. ${status}` : status),
    [event, status],
  );
}
