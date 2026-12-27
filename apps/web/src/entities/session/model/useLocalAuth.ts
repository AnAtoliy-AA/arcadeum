'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation } from '@/shared/hooks/useMutation';

import {
  fetchProfile,
  loginLocal,
  registerLocal,
  logoutSession,
  type LoginResponse,
} from '@/entities/session/api/authApi';
import { parseApiError } from '@/entities/session/lib/parseApiError';
import { trackShareConversionTracked } from '@/shared/analytics/funnel';
import { type SessionTokensValue } from '@/entities/session/model/useSessionTokens';
import { useRouter } from 'next/navigation';
import { useRoutes } from '@/shared/config/useRoutes';
import { useSessionStore } from '@/entities/session/store/sessionStore';
import type {
  LocalAuthMode,
  LocalAuthState,
  SessionTokensSnapshot,
} from './types';

export type UseLocalAuthResult = LocalAuthState & {
  register: (params: {
    email: string;
    password: string;
    username: string;
    referralCode?: string;
    birthYear?: number;
    birthMonth?: number;
  }) => Promise<void>;
  login: (params: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<void>;
  toggleMode: () => void;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  setMode: (mode: LocalAuthMode) => void;
};

function mergeSnapshot(
  session: SessionTokensValue,
  response: LoginResponse,
  provider: 'local' | 'oauth',
  fallbackEmail?: string | null,
): Promise<SessionTokensSnapshot> {
  return session.setTokens({
    provider,
    accessToken: response.accessToken,
    accessTokenExpiresAt: response.accessTokenExpiresAt ?? null,
    refreshToken: response.refreshToken ?? null,
    refreshTokenExpiresAt: response.refreshTokenExpiresAt ?? null,
    tokenType: 'Bearer',
    userId: response.user?.id ?? null,
    email: response.user?.email ?? fallbackEmail ?? null,
    username: response.user?.username ?? null,
    displayName:
      response.user?.displayName ??
      response.user?.username ??
      response.user?.email ??
      null,
    role: response.user?.role ?? null,
    xp: response.user?.xp ?? 0,
  });
}

export function useLocalAuth(session: SessionTokensValue): UseLocalAuthResult {
  const router = useRouter();
  const routes = useRoutes();
  const mode = useSessionStore((s) => s.mode);
  const setMode = useSessionStore((s) => s.setMode);
  const [state, setState] = useState<Omit<LocalAuthState, 'mode'>>(() => ({
    loading: false,
    error: null,
    accessToken: null,
    email: null,
    username: null,
    displayName: null,
  }));
  const hasCheckedOnceRef = useRef(false);

  const toggleMode = useCallback(() => {
    setMode(mode === 'login' ? 'register' : 'login');
    setState((current) => ({
      ...current,
      error: null,
    }));
  }, [mode, setMode]);

  const applySnapshot = useCallback((snapshot: SessionTokensSnapshot) => {
    setState((current) => ({
      ...current,
      loading: false,
      error: null,
      accessToken: snapshot.accessToken,
      email: snapshot.email ?? current.email,
      username: snapshot.username,
      displayName: snapshot.displayName,
    }));
  }, []);

  const { mutateAsync: registerMutation } = useMutation({
    mutationFn: registerLocal,
  });

  const { mutateAsync: loginMutation } = useMutation({
    mutationFn: loginLocal,
  });

  const register = useCallback(
    async ({
      email,
      password,
      username,
      referralCode,
      birthYear,
      birthMonth,
    }: {
      email: string;
      password: string;
      username: string;
      referralCode?: string;
      birthYear?: number;
      birthMonth?: number;
    }) => {
      // Manual state management is replaced by query, but we need to update our local composite state
      // or we can rely on query state.
      // However, the original hook maintains comprehensive state including mode.
      setState((current) => ({ ...current, loading: true, error: null }));
      try {
        await registerMutation({
          email: email.trim(),
          password,
          username: username.trim(),
          referralCode,
          birthYear,
          birthMonth,
        });
        setState((current) => ({
          ...current,
          loading: false,
          error: null,
        }));
        if (referralCode) {
          trackShareConversionTracked(referralCode);
        }
        setMode('login');
      } catch (error) {
        const rawMessage =
          error instanceof Error ? error.message : String(error);
        const { message } = parseApiError(rawMessage);
        setState((current) => ({
          ...current,
          loading: false,
          error: message,
        }));
      }
    },
    [registerMutation, setMode],
  );

  const login = useCallback(
    async ({
      email,
      password,
      rememberMe,
    }: {
      email: string;
      password: string;
      rememberMe?: boolean;
    }) => {
      const trimmedEmail = email.trim();
      setState((current) => ({ ...current, loading: true, error: null }));
      try {
        const response = await loginMutation({
          email: trimmedEmail,
          password,
          rememberMe,
        });
        const snapshot = await mergeSnapshot(
          session,
          response,
          'local',
          trimmedEmail,
        );
        applySnapshot(snapshot);
        if (response.restricted) {
          router.replace(`${routes.moderationCenter}?restricted=1`);
          router.refresh();
          return;
        }
        // Force Server Components to re-render with the new cookie so the
        // header BalanceChip (and any other authed SSR data) shows immediately.
        router.refresh();
      } catch (error) {
        const rawMessage =
          error instanceof Error ? error.message : String(error);
        const { message } = parseApiError(rawMessage);
        setState((current) => ({
          ...current,
          loading: false,
          error: message,
        }));
      }
    },
    [applySnapshot, session, loginMutation, router, routes],
  );

  const logout = useCallback(async () => {
    await logoutSession().catch(() => {});
    await session.clearTokens();
    hasCheckedOnceRef.current = false;
    setState((current) => ({
      ...current,
      accessToken: null,
      email: null,
      username: null,
      displayName: null,
    }));
  }, [session]);

  const checkSession = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const baseSnapshot = session.hydrated
        ? session.snapshot
        : await session.reload();
      if (!baseSnapshot.accessToken) {
        // No in-memory access token (e.g. right after a page load).
        // SessionRoleSync owns restoring it from the httpOnly refresh
        // cookie; refreshing here would race it and burn the shared lock.
        setState((current) => ({
          ...current,
          loading: false,
          accessToken: null,
          email: null,
          username: null,
          displayName: null,
        }));
        return;
      }

      try {
        const profile = await fetchProfile(baseSnapshot.accessToken);
        const merged = await session.setTokens({
          provider: baseSnapshot.provider,
          accessToken: baseSnapshot.accessToken,
          accessTokenExpiresAt: baseSnapshot.accessTokenExpiresAt,
          refreshToken: baseSnapshot.refreshToken,
          refreshTokenExpiresAt: baseSnapshot.refreshTokenExpiresAt,
          tokenType: baseSnapshot.tokenType,
          userId: profile.id ?? baseSnapshot.userId,
          email: profile.email ?? baseSnapshot.email,
          username: profile.username ?? baseSnapshot.username,
          displayName:
            profile.displayName ??
            profile.username ??
            profile.email ??
            baseSnapshot.displayName,
          role: profile.role ?? baseSnapshot.role,
          xp: profile.xp ?? baseSnapshot.xp ?? 0,
        });
        applySnapshot(merged);
      } catch (profileError) {
        try {
          const refreshed = await session.refreshTokens();
          if (!refreshed.accessToken) {
            throw profileError;
          }
          const profile = await fetchProfile(refreshed.accessToken);
          const merged = await session.setTokens({
            provider: refreshed.provider,
            accessToken: refreshed.accessToken,
            accessTokenExpiresAt: refreshed.accessTokenExpiresAt,
            refreshToken: refreshed.refreshToken,
            refreshTokenExpiresAt: refreshed.refreshTokenExpiresAt,
            tokenType: refreshed.tokenType,
            userId: profile.id ?? refreshed.userId,
            email: profile.email ?? refreshed.email,
            username: profile.username ?? refreshed.username,
            displayName:
              profile.displayName ??
              profile.username ??
              profile.email ??
              refreshed.displayName,
            role: profile.role ?? refreshed.role,
            xp: profile.xp ?? refreshed.xp ?? 0,
          });
          applySnapshot(merged);
        } catch (retryError) {
          // The store already cleared the session on a definite 401;
          // transient failures keep it so the user is not logged out.
          setState((current) => ({
            ...current,
            loading: false,
            accessToken: null,
            email: null,
            username: null,
            displayName: null,
            error:
              retryError instanceof Error
                ? retryError.message
                : String(retryError),
          }));
        }
      }
    } catch (error) {
      setState((current) => ({
        ...current,
        loading: false,
        error: error instanceof Error ? error.message : String(error),
      }));
    }
  }, [applySnapshot, session]);

  useEffect(() => {
    if (!session.hydrated) {
      return;
    }

    const snapshot = session.snapshot;
    setState((current) => ({
      ...current,
      accessToken: snapshot.accessToken,
      email: snapshot.email,
      username: snapshot.username,
      displayName: snapshot.displayName,
    }));
  }, [session.hydrated, session.snapshot]);

  useEffect(() => {
    if (!session.hydrated || hasCheckedOnceRef.current) {
      return;
    }
    hasCheckedOnceRef.current = true;
    void checkSession();
  }, [checkSession, session.hydrated]);

  const value: UseLocalAuthResult = useMemo(
    () => ({
      ...state,
      mode,
      register,
      login,
      toggleMode,
      logout,
      checkSession,
      setMode,
    }),
    [state, mode, register, login, toggleMode, logout, checkSession, setMode],
  );

  return value;
}
