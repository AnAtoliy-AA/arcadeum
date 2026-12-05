'use client';

import { LinkButton } from '@arcadeum/ui';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useRoutes } from '@/shared/config/useRoutes';

/**
 * Fills the rest of the row when the feed holds only one or two cards, so
 * a short list reads as "more to come" instead of an empty gap.
 */
export function ActivityFeedCtaTile({ className }: { className?: string }) {
  const { t } = useTranslation();
  const routes = useRoutes();
  return (
    <li className={cx('list-none', className)} data-testid="activity-feed-cta">
      <div className="flex h-full flex-col items-start justify-center gap-3 rounded-2xl border border-dashed border-[var(--glassBorder)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="m-0 text-[14px] font-semibold text-[var(--color)]">
            {t('home.activityFeed.ctaTileTitle')}
          </p>
          <p className="m-0 text-[13px] text-[var(--textSecondary)]">
            {t('home.activityFeed.ctaTileBody')}
          </p>
        </div>
        <LinkButton href={routes.games} variant="primary" size="sm">
          {t('home.activityFeed.emptyCta')}
        </LinkButton>
      </div>
    </li>
  );
}
