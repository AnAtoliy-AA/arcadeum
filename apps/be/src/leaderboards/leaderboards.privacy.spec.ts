import type { AgePolicyService } from '../age-policy';
import { PRIVATE_PLAYER_NAME } from '../age-policy/lib/public-identity';
import {
  hydratePlayer,
  type RealLeaderboardEntry,
} from './leaderboards.hydrate';
import { maskPrivateEntries } from './leaderboards.privacy';

const entry = (id: string, rank: number): RealLeaderboardEntry => ({
  rank,
  playerId: id,
  username: `user_${id}`,
  displayName: `Display ${id}`,
  totalGames: 10,
  wins: 6,
  losses: 4,
  winRate: 60,
  elo: 1500,
  countryCode: 'DE',
  role: 'premium',
  equippedAvatarId: 'avatar-1',
  equippedBadgeId: 'badge-1',
  equippedNameColorId: 'color-1',
  equippedFrameId: 'frame-1',
  equippedAuraId: 'aura-1',
  equippedBannerId: 'banner-1',
});

const policy = (hidden: string[]) =>
  ({
    filterHidden: jest.fn().mockResolvedValue(new Set(hidden)),
  }) as unknown as AgePolicyService & { filterHidden: jest.Mock };

describe('maskPrivateEntries', () => {
  it('replaces name, avatar, cosmetics and country of private players', async () => {
    const [a, b] = await maskPrivateEntries(
      [entry('a', 1), entry('b', 2)],
      policy(['a']),
    );
    expect(a).toMatchObject({
      username: PRIVATE_PLAYER_NAME,
      displayName: null,
      countryCode: null,
      role: null,
      equippedAvatarId: null,
      equippedBadgeId: null,
      equippedFrameId: null,
      isPrivate: true,
    });
    expect(b.username).toBe('user_b');
    expect(b.equippedAvatarId).toBe('avatar-1');
  });

  it('keeps stats, rank and id so the board still adds up', async () => {
    const [a] = await maskPrivateEntries([entry('a', 3)], policy(['a']));
    expect(a).toMatchObject({ rank: 3, playerId: 'a', wins: 6, elo: 1500 });
  });

  it('never hides the viewer from themselves', async () => {
    const [a] = await maskPrivateEntries([entry('a', 1)], policy(['a']), 'a');
    expect(a.username).toBe('user_a');
    expect(a.isPrivate).toBeUndefined();
  });

  it('hydrates the flag and a neutral name for the client', async () => {
    const [a] = await maskPrivateEntries([entry('a', 1)], policy(['a']));
    const row = hydratePlayer(a);
    expect(row.name).toBe(PRIVATE_PLAYER_NAME);
    expect(row.isPrivate).toBe(true);
    expect(row.countryCode).toBeUndefined();
    expect(row.equippedAvatarId).toBeNull();
  });

  it('does not tag public rows', () => {
    expect(hydratePlayer(entry('b', 2)).isPrivate).toBeUndefined();
  });

  it('passes entries through without a policy or when nobody is hidden', async () => {
    const rows = [entry('a', 1)];
    expect(await maskPrivateEntries(rows, undefined)).toBe(rows);
    expect(await maskPrivateEntries(rows, policy([]))).toBe(rows);
    expect(await maskPrivateEntries([], policy(['a']))).toEqual([]);
  });

  it('asks the policy once for the whole page', async () => {
    const p = policy(['a']);
    await maskPrivateEntries([entry('a', 1), entry('b', 2), entry('c', 3)], p);
    expect(p.filterHidden).toHaveBeenCalledTimes(1);
    expect(p.filterHidden).toHaveBeenCalledWith(['a', 'b', 'c']);
  });
});
