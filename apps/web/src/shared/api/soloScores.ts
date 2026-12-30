import { apiClient, type ApiClientOptions } from '@/shared/lib/api-client';
import {
  buildSoloScoreSyncRequest,
  type SoloScoreSyncRequest,
  type SyncResponse,
} from '@arcadeum/games-core/contracts';

export interface SoloScoreRecord {
  gameId: string;
  difficulty: string;
  score: number;
  moves: number;
  durationMs: number;
  result: 'won' | 'lost';
  sessionId: string;
  timestamp: number;
  usedUndo?: boolean;
}

export interface SoloLeaderboardEntry {
  rank: number;
  playerId: string;
  username: string;
  displayName: string | null;
  role?: string | null;
  score: number;
  moves: number;
  durationMs: number;
  totalGames: number;
  equippedAvatarId: string | null;
  equippedBadgeId: string | null;
  equippedNameColorId: string | null;
  equippedFrameId: string | null;
  /** Age policy keeps this player private: show a neutral name and avatar. */
  isPrivate?: boolean;
}

export interface SoloLeaderboardResponse {
  entries: SoloLeaderboardEntry[];
  total: number;
}

export interface SoloPersonalBest {
  gameId: string;
  difficulty: string;
  bestScore: number;
  bestMoves: number;
  bestDurationMs: number;
  totalGames: number;
  wins: number;
}

export interface SoloRecentGame {
  gameId: string;
  difficulty: string;
  score: number;
  moves: number;
  durationMs: number;
  result: 'won' | 'lost';
  timestamp: number;
}

export const soloScoresApi = {
  getLeaderboard: async (
    gameId: string,
    difficulty: string,
    sortBy: 'score' | 'durationMs' = 'score',
    order: 'asc' | 'desc' = 'desc',
    limit = 20,
    offset = 0,
    options?: ApiClientOptions,
    usedUndo?: boolean,
  ): Promise<SoloLeaderboardResponse> => {
    const params = new URLSearchParams({
      gameId,
      difficulty,
      sortBy,
      order,
      limit: String(limit),
      offset: String(offset),
    });
    if (usedUndo !== undefined) {
      params.append('usedUndo', String(usedUndo));
    }
    return apiClient.get<SoloLeaderboardResponse>(
      `/games/solo-scores/leaderboard?${params.toString()}`,
      options,
    );
  },

  getPersonalBests: async (
    gameId?: string,
    options?: ApiClientOptions,
  ): Promise<SoloPersonalBest[]> => {
    const params = new URLSearchParams();
    if (gameId) params.append('gameId', gameId);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiClient.get<SoloPersonalBest[]>(
      `/games/solo-scores/best${qs}`,
      options,
    );
  },

  syncScores: async (
    records: SoloScoreRecord[],
    options?: ApiClientOptions,
  ): Promise<SyncResponse> => {
    // The builder projects onto the shared contract, so stale fields on
    // locally persisted records can never trigger a 400 from the backend's
    // forbidNonWhitelisted validation pipe.
    const body: SoloScoreSyncRequest = buildSoloScoreSyncRequest(records);
    return apiClient.post<SyncResponse>(
      '/games/solo-scores/sync',
      body,
      options,
    );
  },

  getRecentGames: async (
    gameId?: string,
    difficulty?: string,
    limit = 20,
    options?: ApiClientOptions,
  ): Promise<SoloRecentGame[]> => {
    const params = new URLSearchParams();
    if (gameId) params.append('gameId', gameId);
    if (difficulty) params.append('difficulty', difficulty);
    params.append('limit', String(limit));
    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiClient.get<SoloRecentGame[]>(
      `/games/solo-scores/recent${qs}`,
      options,
    );
  },
};
