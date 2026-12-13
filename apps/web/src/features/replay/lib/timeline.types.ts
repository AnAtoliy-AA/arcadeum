import type { ReplaySnapshot } from './types';

/** One position of the replay; index 0 is the position before any move. */
export interface TimelineStep {
  snapshot: ReplaySnapshot | null;
  /** Engine action that produced this position (null for the start). */
  action: string | null;
  actorId: string | null;
  notation?: string;
  dice?: number[];
}

export type ReplayTimeline =
  /** Every move can be stepped through. */
  | { mode: 'steps'; steps: TimelineStep[] }
  /** Older replay: moves were not recorded, only the final position. */
  | { mode: 'final'; final: ReplaySnapshot }
  /** Nothing usable was stored. */
  | { mode: 'unavailable' };
