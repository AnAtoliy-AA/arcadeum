import { useCallback, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSessionTokens } from '@/stores/sessionTokens';
import { moderationApi } from '../api';
import type { BlockedUser } from '../types';

export const BLOCKED_QUERY_KEY = ['moderation', 'blocked'] as const;

/** Auth options shared by every moderation request. */
export function useModerationAuth() {
  const { tokens, refreshTokens } = useSessionTokens();
  return useMemo(
    () => ({ accessToken: tokens.accessToken, refreshTokens }),
    [tokens.accessToken, refreshTokens],
  );
}

/** The signed-in user's block list, plus block/unblock helpers. */
export function useBlockedUsers() {
  const auth = useModerationAuth();
  const queryClient = useQueryClient();
  const enabled = Boolean(auth.accessToken);

  const query = useQuery({
    queryKey: BLOCKED_QUERY_KEY,
    queryFn: () => moderationApi.listBlocked(auth),
    enabled,
    staleTime: 60_000,
  });

  const blockedIds = useMemo(
    () => new Set((query.data ?? []).map((u) => u.id)),
    [query.data],
  );

  const invalidate = useCallback(
    () => queryClient.invalidateQueries({ queryKey: BLOCKED_QUERY_KEY }),
    [queryClient],
  );

  const block = useMutation({
    mutationFn: (userId: string) => moderationApi.blockUser(auth, userId),
    onSuccess: (_data, userId) => {
      queryClient.setQueryData<BlockedUser[]>(BLOCKED_QUERY_KEY, (prev) =>
        prev?.some((u) => u.id === userId)
          ? prev
          : [...(prev ?? []), { id: userId }],
      );
      void invalidate();
    },
  });

  const unblock = useMutation({
    mutationFn: (userId: string) => moderationApi.unblockUser(auth, userId),
    onSuccess: (_data, userId) => {
      queryClient.setQueryData<BlockedUser[]>(BLOCKED_QUERY_KEY, (prev) =>
        (prev ?? []).filter((u) => u.id !== userId),
      );
      void invalidate();
    },
  });

  return {
    blocked: query.data ?? [],
    blockedIds,
    isLoading: query.isLoading && enabled,
    isError: query.isError,
    refetch: query.refetch,
    block,
    unblock,
  };
}
