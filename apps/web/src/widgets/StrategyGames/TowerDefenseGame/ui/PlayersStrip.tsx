'use client';

import { memo } from 'react';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { TowerDefensePlayer } from '../types';

interface PlayersStripProps {
  players: TowerDefensePlayer[];
  endedThisRound: string[];
  currentPlayerId: string | null;
  currentUserId: string | null;
  colors: Record<string, string>;
  resolveName: (id: string) => string;
}

function PlayersStripImpl({
  players,
  endedThisRound,
  currentPlayerId,
  currentUserId,
  colors,
  resolveName,
}: PlayersStripProps) {
  const { t } = useTranslation();
  return (
    <ul
      data-testid="td-players"
      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {players.map((p) => {
        const ended = endedThisRound.includes(p.playerId);
        const onClock = p.playerId === currentPlayerId;
        const status = !p.alive
          ? null
          : ended
            ? t('games.tower_defense_v1.game.ready')
            : onClock
              ? t('games.tower_defense_v1.game.building')
              : null;
        return (
          <li
            key={p.playerId}
            className={cx(
              'flex flex-col gap-0.5 rounded-lg border px-2.5 py-2 text-xs',
              'border-[var(--glassBorder)] bg-[var(--backgroundHover)]',
              onClock && 'ring-2 ring-[var(--primary)]',
              !p.alive && 'opacity-50',
            )}
          >
            <span className="flex items-center gap-1.5 font-semibold text-[var(--color)]">
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: colors[p.playerId] }}
              />
              <span className="truncate">
                {p.playerId === currentUserId
                  ? t('games.tower_defense_v1.game.you')
                  : resolveName(p.playerId)}
              </span>
            </span>
            <span className="text-[var(--textSecondary)]">
              {'🪙 '}
              {p.gold}
              {' · '}
              {t('games.tower_defense_v1.game.killsLabel')} {p.kills}
            </span>
            {status ? (
              <span className="text-[var(--textMuted)]">{status}</span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export const PlayersStrip = memo(PlayersStripImpl);
