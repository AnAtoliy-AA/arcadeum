'use server';

import { serverAuthFetch } from '@/shared/lib/server-auth-fetch';

export interface XpBackfillSessionGame {
  gameId: string;
  sessions: number;
  playerResults: number;
  alreadyInStats: number;
  wins: number;
  losses: number;
  draws: number;
  xp: number;
}

/** Phase 1: finished live sessions the post-match step never processed. */
export interface XpBackfillSessionSummary {
  dryRun: boolean;
  scannedSessions: number;
  creditedSessions: number;
  playerResults: number;
  players: number;
  totalXp: number;
  failures: number;
  oldestSession: string | null;
  newestSession: string | null;
  skipped: Partial<Record<string, number>>;
  byGame: XpBackfillSessionGame[];
  perPlayer: Array<{ userId: string; sessions: number; xp: number }>;
}

export interface XpBackfillResult {
  affected: number;
  skipped: number;
  details: Array<{
    userId: string;
    calculatedXp: number;
    previousXp: number;
    updated: boolean;
    level: number;
  }>;
  sessions?: XpBackfillSessionSummary;
}

export type AdminXpBackfillActionError = 'forbidden' | 'generic';

export type AdminXpBackfillActionResult =
  | { ok: true; data: XpBackfillResult }
  | { ok: false; error: AdminXpBackfillActionError };

export async function runXpBackfillAction(
  dryRun: boolean,
): Promise<AdminXpBackfillActionResult> {
  // The API treats anything but an explicit `false` as a dry run.
  const query = `?dryRun=${dryRun ? 'true' : 'false'}`;
  const res = await serverAuthFetch(`/admin/xp-backfill${query}`, {
    method: 'POST',
  });

  if (!res.ok) {
    const error: AdminXpBackfillActionError =
      res.status === 403 ? 'forbidden' : 'generic';
    return { ok: false, error };
  }

  return { ok: true, data: (await res.json()) as XpBackfillResult };
}
