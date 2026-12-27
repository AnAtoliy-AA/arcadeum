import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

export type RankBadgeTier =
  | 'mythic'
  | 'diamond'
  | 'platinum'
  | 'gold'
  | 'silver'
  | 'bronze';

const rankBadgeBase =
  'inline-flex px-2 py-1 rounded font-bold min-w-[36px] text-center border';

const rankTierClasses: Record<RankBadgeTier, string> = {
  mythic:
    'bg-[rgba(236,72,153,0.18)] text-[var(--accentFg)] border-[var(--mythicAccent)]',
  diamond:
    'bg-[rgba(34,211,238,0.16)] text-[color-mix(in_srgb,var(--diamondAccent)_35%,var(--color))] border-[var(--diamondAccent)]',
  platinum:
    'bg-[rgba(167,139,250,0.16)] text-[color-mix(in_srgb,var(--platinumAccent)_35%,var(--color))] border-[var(--platinumAccent)]',
  gold: 'bg-[rgba(250,204,21,0.16)] text-[color-mix(in_srgb,var(--goldAccent)_35%,var(--color))] border-[var(--goldAccent)]',
  silver:
    'bg-[rgba(148,163,184,0.16)] text-[color-mix(in_srgb,var(--silverAccent)_35%,var(--color))] border-[var(--silverAccent)]',
  bronze:
    'bg-[rgba(180,83,9,0.16)] text-[color-mix(in_srgb,var(--bronzeAccent)_35%,var(--color))] border-[var(--bronzeAccent)]',
};

export type RankBadgeProps = {
  tier?: RankBadgeTier;
  children?: ReactNode;
  className?: string;
};

export function RankBadge({ tier = 'gold', className, children }: RankBadgeProps) {
  return (
    <span className={cx(rankBadgeBase, rankTierClasses[tier], className)}>
      {children}
    </span>
  );
}
