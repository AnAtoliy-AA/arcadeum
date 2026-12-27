'use client';

import { memo } from 'react';
import { UserIcon, type PlayerAvatarSize } from '@arcadeum/ui';
import { cx } from '@arcadeum/ui/utils/cx';

const DISC_PX: Record<PlayerAvatarSize, number> = {
  icon: 32,
  sm: 44,
  md: 72,
  lg: 140,
  card: 140,
  profile: 140,
};

export interface PrivatePlayerAvatarProps {
  size?: PlayerAvatarSize;
  className?: string;
  'data-testid'?: string;
}

/**
 * Neutral silhouette for players the age policy keeps private: no initials,
 * no cosmetics, nothing that identifies the account. Decorative (the visible
 * name next to it says "Private player").
 */
export const PrivatePlayerAvatar = memo(function PrivatePlayerAvatar({
  size = 'icon',
  className,
  'data-testid': testId = 'private-player-avatar',
}: PrivatePlayerAvatarProps) {
  const px = DISC_PX[size];
  return (
    <span
      aria-hidden
      data-testid={testId}
      style={{ width: px, height: px }}
      className={cx(
        'flex shrink-0 items-center justify-center rounded-full border border-[var(--glassBorder)] bg-[var(--backgroundHover)] text-[var(--textSecondary)]',
        className,
      )}
    >
      <UserIcon size={Math.round(px / 2)} />
    </span>
  );
});
