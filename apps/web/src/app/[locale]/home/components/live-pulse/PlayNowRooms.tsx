'use client';

import { LinkButton, LockIcon } from '@arcadeum/ui';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useRoutes } from '@/shared/config/useRoutes';
import type { LiveRoomItem } from '@/features/live-stats';
import { LivePulseGameBadge, useLiveGameInfo } from './LivePulseGameBadge';

/** "Chess · Waiting for players · 1/2 players · Join" */
function RoomRow({ room }: { room: LiveRoomItem }) {
  const { t } = useTranslation();
  const routes = useRoutes();
  const game = useLiveGameInfo()(room.gameId);
  const live = room.status === 'in_progress';
  const action = live ? t('home.liveRoomWatch') : t('home.liveRoomJoin');
  return (
    <li
      data-testid="live-room"
      data-status={room.status}
      className="flex items-center gap-3 rounded-2xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-2.5 pr-3"
    >
      <LivePulseGameBadge gameId={room.gameId} accent={game.accent} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-1.5 text-[14px] font-semibold text-[var(--color)]">
          <span className="truncate" title={room.name || undefined}>
            {game.name}
          </span>
          {room.hasPassword && (
            <span
              className="shrink-0 text-[var(--textSecondary)]"
              title={t('home.liveRoomLocked')}
            >
              <span aria-hidden>
                <LockIcon size={12} />
              </span>
              <span className="sr-only">{t('home.liveRoomLocked')}</span>
            </span>
          )}
        </span>
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 text-[12px] text-[var(--textSecondary)]">
          <span
            className={cx(
              'inline-flex items-center gap-1 font-semibold',
              live
                ? 'text-[color-mix(in_srgb,var(--danger)_60%,var(--color))]'
                : 'text-[color-mix(in_srgb,var(--success)_70%,var(--color))]',
            )}
          >
            <span
              aria-hidden
              className={cx(
                'h-1.5 w-1.5 rounded-full',
                live
                  ? 'bg-[var(--danger)] motion-safe:animate-pulse'
                  : 'bg-[var(--success)]',
              )}
            />
            {live ? t('home.liveRoomLive') : t('home.liveRoomWaiting')}
          </span>
          <span aria-hidden className="hidden sm:inline">
            ·
          </span>
          <span className="whitespace-nowrap tabular-nums">
            {live
              ? t('home.liveRoomPlayers', { count: room.currentPlayers })
              : t('home.liveRoomSeats', {
                  current: room.currentPlayers,
                  max: room.maxPlayers,
                })}
          </span>
        </span>
      </div>
      <LinkButton
        href={routes.gameRoom(room.id)}
        size="sm"
        variant={live ? 'ghost' : 'outline'}
        className="shrink-0 px-4"
        data-testid={live ? 'live-room-watch' : 'live-room-join'}
        aria-label={`${action}: ${game.name}`}
      >
        {action}
      </LinkButton>
    </li>
  );
}

/** Open rooms to join, then live matches to watch. */
export function PlayNowRooms({ rooms }: { rooms: LiveRoomItem[] }) {
  return (
    <ul
      data-testid="live-rooms-list"
      className="flex list-none flex-col gap-2 p-0"
    >
      {rooms.map((room) => (
        <RoomRow key={room.id} room={room} />
      ))}
    </ul>
  );
}
