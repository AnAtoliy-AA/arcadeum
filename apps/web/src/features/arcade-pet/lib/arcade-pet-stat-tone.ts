/** Below this a pet counts as hungry (matches the engine's hungry mood). */
export const STAT_LOW_THRESHOLD = 25;
/** At or above this a stat is healthy. */
export const STAT_HEALTHY_THRESHOLD = 60;

/**
 * Colour token for a 0-100 "more is better" stat bar: full looks good,
 * low looks urgent.
 */
export function statBarColor(value: number): string {
  if (value >= STAT_HEALTHY_THRESHOLD) return 'var(--success)';
  if (value >= STAT_LOW_THRESHOLD) return 'var(--warning)';
  return 'var(--danger)';
}
