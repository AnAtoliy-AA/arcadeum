import 'server-only';
import { serverAuthFetch } from '@/shared/lib/server-auth-fetch';

/** Mirrors `ChallengeStatsView` in apps/be/src/challenges/dto/challenge-views.ts. */
export interface ChallengeStats {
  windowDays: number;
  created: number;
  accepted: number;
  completed: number;
  rewarded: number;
  payout: number;
}

/** Null when the BE is unreachable so the page can show an error state. */
export async function getChallengeStats(
  days = 30,
): Promise<ChallengeStats | null> {
  try {
    const res = await serverAuthFetch(`/challenges/admin/stats?days=${days}`);
    if (!res.ok) return null;
    return (await res.json()) as ChallengeStats;
  } catch {
    return null;
  }
}
