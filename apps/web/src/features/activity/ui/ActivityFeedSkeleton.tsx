'use client';

import { Skeleton, SkeletonCircle } from '@arcadeum/ui';
import { FEED_GRID } from './feedLayout';

export function ActivityFeedSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul aria-hidden data-testid="activity-feed-skeleton" className={FEED_GRID}>
      {Array.from({ length: count }, (_, i) => {
        const delay = `${i * 80}ms`;
        return (
          <li
            key={i}
            className="flex list-none flex-col gap-3 rounded-2xl border border-[var(--borderColor)] bg-[var(--glassBg)] p-4"
          >
            <div className="flex items-center gap-3">
              <SkeletonCircle width={32} height={32} delay={delay} />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Skeleton
                  height={12}
                  width="45%"
                  variant="text"
                  delay={delay}
                />
                <Skeleton
                  height={10}
                  width="25%"
                  variant="text"
                  delay={delay}
                />
              </div>
              <Skeleton
                height={20}
                width={52}
                variant="rectangular"
                delay={delay}
              />
            </div>
            <Skeleton height={10} width="60%" variant="text" delay={delay} />
          </li>
        );
      })}
    </ul>
  );
}
