import type { PetStage, PetState } from '@arcadeum/games-core';

export interface AwaySummary {
  petName: string;
  awayMs: number;
  hungerDrop: number;
  growthHoursGained: number;
  stageBefore: PetStage;
  stageAfter: PetStage;
}

/** Shortest absence that is worth reporting to the player. */
export const MIN_AWAY_MS = 15 * 60 * 1000;

/**
 * Compares a pet before and after offline decay. Returns null when the
 * player was away only briefly or nothing noticeable changed.
 */
export function buildAwaySummary(
  before: PetState,
  after: PetState,
  now: number,
): AwaySummary | null {
  const awayMs = now - before.timestamps.lastInteractedAt;
  if (!Number.isFinite(awayMs) || awayMs < MIN_AWAY_MS) return null;

  const hungerDrop = Math.max(
    0,
    Math.round(before.stats.hunger - after.stats.hunger),
  );
  const growthHoursGained = Math.max(
    0,
    Math.round(
      ((after.stats.growthHours ?? 0) - (before.stats.growthHours ?? 0)) * 10,
    ) / 10,
  );
  if (
    hungerDrop === 0 &&
    growthHoursGained === 0 &&
    before.stage === after.stage
  ) {
    return null;
  }

  return {
    petName: after.name,
    awayMs,
    hungerDrop,
    growthHoursGained,
    stageBefore: before.stage,
    stageAfter: after.stage,
  };
}

export function formatAwayDuration(awayMs: number): string {
  const totalMinutes = Math.floor(awayMs / 60_000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

/**
 * Growth gained while away as a readable duration ("1h 30m"), formatted like
 * the away duration. Null when it rounds to under a minute so the UI can
 * hide the growth sentence instead of printing "0h".
 */
export function formatGrowthGained(growthHours: number): string | null {
  if (!Number.isFinite(growthHours)) return null;
  const ms = growthHours * 3_600_000;
  if (Math.floor(ms / 60_000) < 1) return null;
  return formatAwayDuration(ms);
}

export type AwayMessagePart =
  | { key: 'awayHeader'; params: { duration: string } }
  | { key: 'awayHunger'; params: { name: string; hunger: number } }
  | { key: 'awayGrowth'; params: { growth: string } }
  | { key: 'awayCalm'; params: { name: string } };

/**
 * Splits the away report into independent plain-language sentences. Hunger
 * and growth sentences only appear when something actually changed; when
 * neither did (e.g. only a stage change) a calm line keeps the text natural.
 */
export function buildAwayMessageParts(summary: AwaySummary): AwayMessagePart[] {
  const parts: AwayMessagePart[] = [
    {
      key: 'awayHeader',
      params: { duration: formatAwayDuration(summary.awayMs) },
    },
  ];
  const growth = formatGrowthGained(summary.growthHoursGained);
  if (summary.hungerDrop > 0) {
    parts.push({
      key: 'awayHunger',
      params: { name: summary.petName, hunger: summary.hungerDrop },
    });
  }
  if (growth) {
    parts.push({
      key: 'awayGrowth',
      params: { growth },
    });
  }
  if (parts.length === 1) {
    parts.push({ key: 'awayCalm', params: { name: summary.petName } });
  }
  return parts;
}
