'use client';

import { useTranslation } from '@/shared/i18n/useTranslation';

/**
 * Localized neutral name ("Private player") used wherever the age policy
 * keeps a player out of public view. Same string as the activity feed.
 */
export function usePrivatePlayerLabel(): string {
  const { t } = useTranslation();
  return t('home.activityFeed.hiddenPlayer');
}

/** Picks the public name, or the neutral label for private players. */
export function usePlayerName(): (
  name: string,
  isPrivate?: boolean | null,
) => string {
  const label = usePrivatePlayerLabel();
  return (name, isPrivate) => (isPrivate ? label : name);
}
