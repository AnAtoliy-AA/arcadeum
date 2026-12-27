import { expect, test } from '@playwright/test';
import {
  buildSoloScoreSyncRequest,
  type SoloScoreSyncRecord,
} from '@arcadeum/games-core/contracts';
import { api, apiLogin, authHeaders } from './helpers';

/**
 * Journey: a solo game score reaches the backend. Uses the same contract
 * builder as the web client, including `usedUndo`, the field whose DTO
 * mismatch once made this endpoint return 400 for weeks. The session id is
 * fixed, so repeat runs are idempotent (reported as duplicates).
 */
test('solo score sync accepts a client-shaped record with 2xx', async ({
  request,
}) => {
  const { accessToken } = await apiLogin(request);
  const record: SoloScoreSyncRecord = {
    gameId: 'minesweeper',
    difficulty: 'easy',
    score: 0,
    moves: 1,
    durationMs: 1000,
    result: 'lost',
    sessionId: 'smoke_fixed_session_v1',
    timestamp: Date.UTC(2026, 0, 1),
    usedUndo: true,
  };
  const res = await request.post(api('/games/solo-scores/sync'), {
    headers: authHeaders(accessToken),
    data: buildSoloScoreSyncRequest([record]),
  });
  expect(res.status(), await res.text()).toBeLessThan(300);
  const body = (await res.json()) as { synced: number; duplicates: number };
  expect(body.synced + body.duplicates).toBe(1);
});
