import type { AgePolicyService } from '../age-policy';
import { PRIVATE_PLAYER_NAME } from '../age-policy/lib/public-identity';
import type { RealLeaderboardEntry } from './leaderboards.hydrate';

/** What a private player looks like on a public board. */
function toPrivateEntry(entry: RealLeaderboardEntry): RealLeaderboardEntry {
  return {
    ...entry,
    username: PRIVATE_PLAYER_NAME,
    displayName: null,
    countryCode: null,
    role: null,
    equippedAvatarId: null,
    equippedBadgeId: null,
    equippedNameColorId: null,
    equippedFrameId: null,
    equippedAuraId: null,
    equippedBannerId: null,
    isPrivate: true,
  };
}

/**
 * Hides the name, avatar, cosmetics and country of players the age policy
 * keeps private (minors, undeclared accounts under a restricted policy).
 * Done before search, paging and podium building, so a text search cannot
 * reveal who a private row is. The viewer always sees their own row.
 */
export async function maskPrivateEntries(
  entries: RealLeaderboardEntry[],
  agePolicy: AgePolicyService | undefined,
  viewerId?: string,
): Promise<RealLeaderboardEntry[]> {
  if (!agePolicy || entries.length === 0) return entries;
  const hidden = await agePolicy.filterHidden(entries.map((e) => e.playerId));
  if (hidden.size === 0) return entries;
  return entries.map((e) =>
    hidden.has(e.playerId) && e.playerId !== viewerId ? toPrivateEntry(e) : e,
  );
}
