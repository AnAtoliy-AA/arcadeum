'use client';

import Link from 'next/link';
import { LinkButton, LockIcon } from '@arcadeum/ui';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useRoutes } from '@/shared/config/useRoutes';
import type { LiveRoomItem } from '@/features/live-stats';
import { LivePulseGameBadge, useLiveGameInfo } from './LivePulseGameBadge';
import { LivePulsePickerButton } from './LivePulsePickerButton';
import { LivePulsePanel } from './LivePulsePanel';

interface Props {
  rooms: LiveRoomItem[];
  /** Total rooms on the platform (lobbies + live), for the "see all" link. */
  total: number;
  known: boolean;
}

function RoomRow({ room }: { room: LiveRoomItem }) {
  const { t } = useTranslation();
  const routes = useRoutes();
  const game = useLiveGameInfo()(room.gameId);
  const live = room.status === 'in_progress';
  return (
    <li
      data-testid="live-room"
      data-status={room.status}
      className="flex items-center gap-3 rounded-2xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-2.5 pr-3"
    >
      <LivePulseGameBadge gameId={room.gameId} accent={game.accent} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-1.5 text-[14px] font-semibold text-[var(--color)]">
          <span className="truncate">{room.name || game.name}</span>
          {room.hasPassword && (
            <span
              className="shrink-0 text-[var(--textSecondary)]"
              title={t('home.liveRoomLocked')}
            >
              <LockIcon size={12} />
              <span className="sr-only">{t('home.liveRoomLocked')}</span>
            </span>
          )}
        </span>
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 text-[12px] text-[var(--textSecondary)]">
          <span className="truncate">{game.name}</span>
          <span aria-hidden className="hidden sm:inline">
            ·
          </span>
          <span
            className={cx(
              'inline-flex items-center gap-1 font-semibold',
              live
                ? 'text-[color-mix(in_srgb,var(--danger)_60%,var(--color))]'
                : 'text-[var(--success)]',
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
          <span className="tabular-nums">
            {t('home.liveRoomSeats', {
              current: room.currentPlayers,
              max: room.maxPlayers,
            })}
          </span>
        </span>
      </div>
      <LinkButton
        href={routes.gameRoom(room.id)}
        size="sm"
        variant={live ? 'secondary' : 'primary'}
        className="shrink-0 px-4"
        data-testid={live ? 'live-room-watch' : 'live-room-join'}
        aria-label={`${live ? t('home.liveRoomWatch') : t('home.liveRoomJoin')}: ${room.name || game.name}`}
      >
        {live ? t('home.liveRoomWatch') : t('home.liveRoomJoin')}
      </LinkButton>
    </li>
  );
}

/** Real rooms to join or watch; a clear way to start one when empty. */
export function LivePulseRooms({ rooms, total, known }: Props) {
  const { t } = useTranslation();
  const routes = useRoutes();
  const empty = known && rooms.length === 0;
  return (
    <LivePulsePanel
      testId="live-rooms-panel"
      title={t('home.liveRoomsTitle')}
      subtitle={t('home.liveRoomsSubtitle')}
      action={
        total > rooms.length ? (
          <Link
            href={routes.rooms}
            data-testid="live-rooms-see-all"
            className="shrink-0 rounded-md text-[13px] font-semibold text-[var(--primary)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
          >
            {t('home.liveRoomsMore')} ({total})
          </Link>
        ) : null
      }
    >
      {!known ? (
        <ul aria-hidden className="flex list-none flex-col gap-2 p-0">
          {[0, 1, 2].map((i) => (
            <li
              key={i}
              className="h-[60px] animate-pulse rounded-2xl bg-[var(--backgroundHover)]"
            />
          ))}
        </ul>
      ) : empty ? (
        <div
          data-testid="live-rooms-empty"
          className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--glassBorder)] px-4 py-6 text-center"
        >
          <p className="text-[15px] font-semibold text-[var(--color)]">
            {t('home.liveRoomsEmptyTitle')}
          </p>
          <p className="max-w-xs text-[13px] text-[var(--textSecondary)]">
            {t('home.liveRoomsEmptyBody')}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <LinkButton
              href={routes.gameCreate}
              size="sm"
              variant="primary"
              data-testid="live-create-room"
            >
              {t('home.liveCreateRoomAction')}
            </LinkButton>
            <LivePulsePickerButton
              variant="secondary"
              label={t('home.livePlayBotAction')}
              testId="live-play-bot"
            />
          </div>
        </div>
      ) : (
        <ul className="flex list-none flex-col gap-2 p-0">
          {rooms.map((room) => (
            <RoomRow key={room.id} room={room} />
          ))}
        </ul>
      )}
    </LivePulsePanel>
  );
}
