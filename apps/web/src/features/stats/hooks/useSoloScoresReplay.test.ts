import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { ApiError } from '@/shared/lib/api-client';
import {
  __resetSoloScoresReplayState,
  useSoloScoresReplay,
} from './useSoloScoresReplay';
import { useSoloScoreStore } from '../store/soloScoreStore';
import { soloScoresApi } from '@/shared/api/soloScores';

vi.mock('@/entities/session/model/useSessionTokens', () => ({
  useSessionTokens: () => ({
    snapshot: { accessToken: 'tok' },
    hydrated: true,
  }),
}));

vi.mock('@/shared/api/soloScores', () => ({
  soloScoresApi: { syncScores: vi.fn() },
}));

const syncScores = vi.mocked(soloScoresApi.syncScores);

function seed(): void {
  useSoloScoreStore.getState().resetScores();
  useSoloScoreStore.getState().addScore({
    gameId: 'minesweeper',
    difficulty: 'easy',
    score: 10,
    moves: 5,
    durationMs: 1000,
    result: 'won',
    sessionId: 's1',
    timestamp: 1,
    usedUndo: false,
  });
}

describe('useSoloScoresReplay retry policy', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    __resetSoloScoresReplayState();
    syncScores.mockReset();
    seed();
  });
  afterEach(() => vi.useRealTimers());

  it('stops after a permanent 400 and never retries', async () => {
    syncScores.mockRejectedValue(new ApiError('Bad Request', 400));
    renderHook(() => useSoloScoresReplay());
    await vi.advanceTimersByTimeAsync(0);
    expect(syncScores).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(60 * 60_000);
    window.dispatchEvent(new Event('online'));
    await vi.advanceTimersByTimeAsync(0);
    expect(syncScores).toHaveBeenCalledTimes(1);
    // Records are kept locally, never dropped.
    expect(useSoloScoreStore.getState().getUnsyncedRecords()).toHaveLength(1);
  });

  it('retries 5xx with backoff, capped at 5 attempts', async () => {
    syncScores.mockRejectedValue(new ApiError('Server', 503));
    renderHook(() => useSoloScoresReplay());
    await vi.advanceTimersByTimeAsync(0);
    expect(syncScores).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(24 * 60 * 60_000);
    expect(syncScores).toHaveBeenCalledTimes(5);
  });

  it('marks records synced on success and on all-duplicate responses', async () => {
    syncScores.mockResolvedValue({ synced: 0, duplicates: 1 });
    renderHook(() => useSoloScoresReplay());
    await vi.advanceTimersByTimeAsync(0);
    expect(useSoloScoreStore.getState().getUnsyncedRecords()).toHaveLength(0);
  });
});
