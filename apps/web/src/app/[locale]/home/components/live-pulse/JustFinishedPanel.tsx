'use client';

import { useMemo } from 'react';
import { LinkButton } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useRoutes } from '@/shared/config/useRoutes';
import { useActivityFeed } from '@/features/activity/model/useActivityFeed';
import { ActivityCompactRow } from '@/features/activity/ui/ActivityCompactRow';
import { newItemsSince } from '@/features/activity/lib/groupActivity';
import { InlineRetryError } from '@/shared/ui/InlineRetryError';
import { ActivityPanel, ActivityPanelSkeleton } from './ActivityPanel';

export const JUST_FINISHED_LIMIT = 5;

/** The latest results, achievements and tournament wins, newest first. */
export function JustFinishedPanel() {
  const { t } = useTranslation();
  const routes = useRoutes();
  const feed = useActivityFeed('all', '');
  // A short glance list: show newly polled items straight away.
  const items = useMemo(
    () =>
      [...feed.pending, ...newItemsSince(feed.pending, feed.items)].slice(
        0,
        JUST_FINISHED_LIMIT,
      ),
    [feed.pending, feed.items],
  );

  let body: React.ReactNode;
  if (feed.status === 'loading') {
    body = <ActivityPanelSkeleton rows={4} testId="just-finished-skeleton" />;
  } else if (feed.status === 'error') {
    body = (
      <InlineRetryError
        message={t('home.homeRecentActivityError')}
        retryLabel={t('home.activityFeed.retry')}
        onRetry={feed.retry}
        data-testid="just-finished-error"
      />
    );
  } else if (items.length === 0) {
    body = (
      <p
        data-testid="just-finished-empty"
        className="rounded-2xl border border-dashed border-[var(--glassBorder)] px-4 py-5 text-center text-[14px] text-[var(--textSecondary)]"
      >
        {t('home.homeRecentActivityEmpty')}
      </p>
    );
  } else {
    body = (
      <ul
        aria-label={t('home.activityFeed.listLabel')}
        className="flex list-none flex-col gap-2 p-0"
      >
        {items.map((item) => (
          <ActivityCompactRow key={item.id} item={item} />
        ))}
      </ul>
    );
  }

  return (
    <ActivityPanel
      testId="activity-just-finished"
      title={t('home.activityJustFinishedTitle')}
      subtitle={t('home.activityJustFinishedSubtitle')}
      footer={
        <LinkButton
          href={routes.activity}
          size="sm"
          variant="ghost"
          className="sm:ml-auto"
          data-testid="activity-see-all-results"
        >
          {t('home.activitySeeAllResults')}
          <span aria-hidden>→</span>
        </LinkButton>
      }
    >
      {body}
    </ActivityPanel>
  );
}
