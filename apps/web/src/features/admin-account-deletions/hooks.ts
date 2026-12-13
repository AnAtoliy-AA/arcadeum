'use client';

import { useQuery } from '@/shared/hooks/useQuery';
import { useMutation } from '@/shared/hooks/useMutation';
import { useRefreshStore } from '@/shared/model/useRefreshStore';
import { useSessionStore } from '@/entities/session/store/sessionStore';
import {
  cancelAccountDeletion,
  fetchAccountDeletions,
  processAccountDeletion,
  type AdminAccountDeletion,
  type AdminAccountDeletionList,
  type AdminDeletionStatus,
} from './api';

export const ADMIN_ACCOUNT_DELETIONS_REFRESH_KEY = 'admin-account-deletions';

export function useAccountDeletions(status: AdminDeletionStatus | null) {
  const accessToken = useSessionStore((s) => s.snapshot.accessToken);
  return useQuery<AdminAccountDeletionList>({
    queryKey: ['admin-account-deletions', status ?? 'all'],
    queryFn: () => fetchAccountDeletions(accessToken!, status),
    refreshKey: ADMIN_ACCOUNT_DELETIONS_REFRESH_KEY,
    enabled: !!accessToken,
  });
}

export function useAccountDeletionAction(kind: 'process' | 'cancel') {
  const accessToken = useSessionStore((s) => s.snapshot.accessToken);
  const triggerRefresh = useRefreshStore((s) => s.triggerRefresh);
  return useMutation<AdminAccountDeletion, { id: string }>({
    mutationFn: ({ id }) =>
      kind === 'process'
        ? processAccountDeletion(id, accessToken!)
        : cancelAccountDeletion(id, accessToken!),
    onSettled: () => triggerRefresh(ADMIN_ACCOUNT_DELETIONS_REFRESH_KEY),
  });
}
