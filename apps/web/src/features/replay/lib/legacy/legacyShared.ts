import type { ReplayAction } from '../types';

export interface LegacyMove {
  actorId: string;
  message: string;
}

/** Recorded legacy actions carry the engine's log line as `payload.message`. */
export function legacyMoves(actions: ReplayAction[]): LegacyMove[] {
  return actions.map((a) => {
    const payload = a.payload;
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'message' in payload &&
      typeof payload.message === 'string'
        ? payload.message
        : '';
    return { actorId: a.userId, message };
  });
}

/** All `(row, col)` pairs in a log line, in order. */
export function parsePairs(message: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const m of message.matchAll(/\((-?\d+),\s*(-?\d+)\)/g)) {
    out.push([Number(m[1]), Number(m[2])]);
  }
  return out;
}

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
