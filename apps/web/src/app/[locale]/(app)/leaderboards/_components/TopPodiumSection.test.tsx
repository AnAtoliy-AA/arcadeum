import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { LeaderboardPlayer } from '@/entities/leaderboard/model/types';
import { TopPodiumSection } from './TopPodiumSection';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string) =>
      key === 'home.activityFeed.hiddenPlayer' ? 'Private player' : key,
  }),
}));
vi.mock('@/features/shop/hooks/useEquippedCosmetics', () => ({
  useEquippedCosmetics: () => ({
    avatarUrl: '/real-face.png',
    badgeUrl: null,
    nameColor: null,
    frameColor: null,
    auraColor: null,
    bannerColor: null,
    backgroundColor: null,
    skinChip: null,
  }),
}));
vi.mock('./MythicBloom', () => ({ MythicBloom: () => null }));

const player = (over: Partial<LeaderboardPlayer>): LeaderboardPlayer =>
  ({
    id: 'p1',
    rank: 1,
    name: 'Real Name',
    tier: 'mythic',
    rating: 2000,
    wins: 10,
    losses: 2,
    draws: 0,
    winrate: 0.8,
    recentForm: ['W', 'W', 'L'],
    equippedAvatarId: 'avatar-1',
    ...over,
  }) as LeaderboardPlayer;

const labels = { cta: 'View profile', runnerUp: '2nd', thirdPlace: '3rd' };

describe('TopPodiumSection with private players', () => {
  it('shows the neutral name and silhouette, and no profile link', () => {
    render(
      <TopPodiumSection
        mythic={{
          ...player({ name: 'Private player', isPrivate: true }),
          ratingDelta: 40,
          streak: 3,
        }}
        second={player({
          id: 'p2',
          rank: 2,
          name: 'Private player',
          isPrivate: true,
        })}
        third={player({ id: 'p3', rank: 3, name: 'Open Player' })}
        mythicLabels={labels}
        regionLabels={{}}
      />,
    );
    expect(screen.getAllByText('Private player').length).toBeGreaterThan(0);
    expect(screen.queryByText('Real Name')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('private-player-avatar').length).toBe(2);
    // Private mythic has no "view profile" button.
    expect(screen.queryByTestId('mythic-challenge')).not.toBeInTheDocument();
    // Public player is still shown by name.
    expect(screen.getByText('Open Player')).toBeInTheDocument();
  });

  it('keeps the profile button for a public mythic', () => {
    render(
      <TopPodiumSection
        mythic={{ ...player({}), ratingDelta: 40, streak: 3 }}
        mythicLabels={labels}
        regionLabels={{}}
      />,
    );
    expect(screen.getByTestId('mythic-challenge')).toBeInTheDocument();
    expect(screen.getByText('Real Name')).toBeInTheDocument();
  });
});
