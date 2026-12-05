'use client';

import { LinkButton } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useRoutes } from '@/shared/config/useRoutes';
import type { LiveRoomItem } from '@/features/live-stats';
import { InlineRetryError } from '@/shared/ui/InlineRetryError';
import type { LiveGameRow, LiveStatus } from './livePulseData';
import { ActivityPanel, ActivityPanelSkeleton } from './ActivityPanel';
import { PlayNowRooms } from './PlayNowRooms';
import { PlayNowGames } from './PlayNowGames';
import { LivePulsePickerButton } from './LivePulsePickerButton';

interface Props {
  status: LiveStatus;
  rooms: LiveRoomItem[];
  games: LiveGameRow[];
  /** Rooms on the platform (open + live), for "View all rooms (N)". */
  totalRooms: number;
  onRetry: () => void;
}

/**
 * Everything you can do right now: rooms to join or watch, busy games,
 * and Quick Match as the one primary action.
 */
export function PlayNowPanel({
  status,
  rooms,
  games,
  totalRooms,
  onRetry,
}: Props) {
  const { t } = useTranslation();
  const routes = useRoutes();
  const quiet = status === 'ready' && rooms.length === 0 && games.length === 0;

  let body: React.ReactNode;
  if (status === 'loading') {
    body = <ActivityPanelSkeleton rows={3} testId="play-now-skeleton" />;
  } else if (status === 'error') {
    body = (
      <InlineRetryError
        message={t('home.activityLiveError')}
        retryLabel={t('home.activityFeed.retry')}
        onRetry={onRetry}
        data-testid="play-now-error"
      />
    );
  } else if (quiet) {
    body = (
      <p
        data-testid="play-now-quiet"
        className="rounded-2xl border border-dashed border-[var(--glassBorder)] px-4 py-5 text-center text-[14px] text-[var(--textSecondary)]"
      >
        {t('home.activityQuiet')}
      </p>
    );
  } else {
    body = (
      <>
        {rooms.length > 0 ? (
          <PlayNowRooms rooms={rooms} />
        ) : (
          <p
            data-testid="live-rooms-empty"
            className="text-[13px] text-[var(--textSecondary)]"
          >
            {t('home.activityNoRooms')}
          </p>
        )}
        {games.length > 0 && <PlayNowGames rows={games} />}
      </>
    );
  }

  return (
    <ActivityPanel
      testId="activity-play-now"
      title={t('home.activityPlayNowTitle')}
      subtitle={t('home.activityPlayNowSubtitle')}
      footer={
        <>
          <LivePulsePickerButton
            label={t('home.liveQuickMatchAction')}
            testId="live-quick-match"
          />
          <LinkButton
            href={routes.gameCreate}
            size="sm"
            variant="secondary"
            data-testid="live-create-room"
          >
            {t('home.liveCreateRoomAction')}
          </LinkButton>
          <LinkButton
            href={routes.rooms}
            size="sm"
            variant="ghost"
            className="sm:ml-auto"
            data-testid="live-view-all-rooms"
          >
            {status === 'ready' && totalRooms > 0
              ? t('home.activityViewAllRoomsCount', { count: totalRooms })
              : t('home.liveViewAllRooms')}
            <span aria-hidden>→</span>
          </LinkButton>
        </>
      }
    >
      {body}
    </ActivityPanel>
  );
}
