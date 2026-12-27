/**
 * Wire contracts shared by the web client and the NestJS backend for the
 * endpoints most likely to drift.
 *
 * Why this exists: the backend runs a global `ValidationPipe` with
 * `forbidNonWhitelisted`, so a request body property the DTO does not declare
 * is rejected with HTTP 400. The web client once attached `usedUndo` to every
 * solo score record while the DTO did not declare it, and `solo-scores/sync`
 * returned 400 for weeks without anyone noticing.
 *
 * How it prevents that class of bug:
 *  - The backend DTO classes `implements` these interfaces, so adding a field
 *    here without declaring it on the DTO is a compile error in `apps/be`.
 *  - The web API modules type their bodies with these interfaces and build
 *    them through the `build*Request` functions below. Builders PROJECT onto
 *    the contract fields, so a stray or legacy property on a locally stored
 *    record (localStorage survives deploys) can never reach the wire.
 *  - `apps/be/src/common/client-contract.spec.ts` runs the real builders
 *    through the real validation pipe settings.
 *  - `pnpm audit:dto` statically compares every web POST/PUT/PATCH body and
 *    `@Query()` DTO against the backend.
 *
 * Keep this file framework-free: no imports, no runtime dependencies.
 */

/* -------------------------------------------------------------------------- */
/* POST /games/solo-scores/sync                                                */
/* -------------------------------------------------------------------------- */

export type SoloScoreResult = 'won' | 'lost' | 'draw';

export interface SoloScoreSyncRecord {
  gameId: string;
  difficulty: string;
  score: number;
  moves: number;
  durationMs: number;
  result: SoloScoreResult;
  sessionId: string;
  timestamp: number;
  usedUndo?: boolean;
}

export interface SoloScoreSyncRequest {
  records: SoloScoreSyncRecord[];
}

export interface SyncResponse {
  synced: number;
  duplicates: number;
}

function projectSoloScore(r: SoloScoreSyncRecord): SoloScoreSyncRecord {
  const out: SoloScoreSyncRecord = {
    gameId: r.gameId,
    difficulty: r.difficulty,
    score: r.score,
    moves: r.moves,
    durationMs: r.durationMs,
    result: r.result,
    sessionId: r.sessionId,
    timestamp: r.timestamp,
  };
  if (typeof r.usedUndo === 'boolean') out.usedUndo = r.usedUndo;
  return out;
}

/** Builds the `solo-scores/sync` body, dropping any non-contract property. */
export function buildSoloScoreSyncRequest(
  records: readonly SoloScoreSyncRecord[],
): SoloScoreSyncRequest {
  return { records: records.map(projectSoloScore) };
}

/* -------------------------------------------------------------------------- */
/* POST /games/stats                                                           */
/* -------------------------------------------------------------------------- */

export type StatsResult = 'won' | 'lost' | 'draw';

export interface StatsSyncRecord {
  gameId: string;
  result: StatsResult;
  timestamp: number;
  sessionId: string;
}

export interface StatsSyncRequest {
  records: StatsSyncRecord[];
}

/** Builds the `games/stats` body, dropping any non-contract property. */
export function buildStatsSyncRequest(
  records: readonly StatsSyncRecord[],
): StatsSyncRequest {
  return {
    records: records.map((r) => ({
      gameId: r.gameId,
      result: r.result,
      timestamp: r.timestamp,
      sessionId: r.sessionId,
    })),
  };
}

/* -------------------------------------------------------------------------- */
/* POST /games/rooms                                                           */
/* -------------------------------------------------------------------------- */

export type RoomVisibility = 'public' | 'private';

export interface CreateRoomRequest {
  gameId: string;
  name: string;
  visibility: RoomVisibility;
  maxPlayers?: number;
  notes?: string;
  password?: string;
  gameOptions?: Record<string, unknown>;
}

/** Builds the `games/rooms` body, dropping any non-contract property. */
export function buildCreateRoomRequest(
  input: CreateRoomRequest,
): CreateRoomRequest {
  const out: CreateRoomRequest = {
    gameId: input.gameId,
    name: input.name,
    visibility: input.visibility,
  };
  if (input.maxPlayers !== undefined) out.maxPlayers = input.maxPlayers;
  if (input.notes !== undefined) out.notes = input.notes;
  if (input.password !== undefined) out.password = input.password;
  if (input.gameOptions !== undefined) out.gameOptions = input.gameOptions;
  return out;
}

/* -------------------------------------------------------------------------- */
/* POST /payments/session                                                      */
/* -------------------------------------------------------------------------- */

export interface CreatePaymentRequest {
  amount: number;
  currency: string;
  description?: string;
}

export interface CreatePaymentResponse {
  paymentUrl: string;
  sessionId: string;
}

/** Builds the `payments/session` body, dropping any non-contract property. */
export function buildCreatePaymentRequest(
  input: CreatePaymentRequest,
): CreatePaymentRequest {
  const out: CreatePaymentRequest = {
    amount: input.amount,
    currency: input.currency,
  };
  if (input.description !== undefined) out.description = input.description;
  return out;
}
