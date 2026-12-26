import {
  ApiError,
  apiClient,
  type ApiClientOptions,
} from '@/shared/lib/api-client';
import { HttpStatus } from '@/shared/lib/http-status';
import type {
  ChallengeAccepted,
  ChallengeCreated,
  ChallengePreview,
  ChallengeSource,
} from './types';

export const challengesApi = {
  create: (
    roomId: string,
    source: ChallengeSource,
    options?: ApiClientOptions,
  ): Promise<ChallengeCreated> =>
    apiClient.post<ChallengeCreated>(
      '/challenges',
      { roomId, source },
      options,
    ),

  /** Returns null when the link is unknown (404) so pages can render a state. */
  getPreview: async (
    token: string,
    options?: ApiClientOptions,
  ): Promise<ChallengePreview | null> => {
    try {
      return await apiClient.get<ChallengePreview>(
        `/challenges/${encodeURIComponent(token)}`,
        { ...options, cache: 'no-store' },
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === HttpStatus.NOT_FOUND) {
        return null;
      }
      throw error;
    }
  },

  accept: (
    token: string,
    options?: ApiClientOptions,
  ): Promise<ChallengeAccepted> =>
    apiClient.post<ChallengeAccepted>(
      `/challenges/${encodeURIComponent(token)}/accept`,
      {},
      options,
    ),
};
