import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSessionStore } from '@/entities/session/store/sessionStore';
import { useSignInPromptStore } from '../store/signInPromptStore';
import { useRequireSession } from './useRequireSession';

function setSession(accessToken: string | null, userId: string | null) {
  useSessionStore.setState((s) => ({
    snapshot: { ...s.snapshot, accessToken, userId },
  }));
}

beforeEach(() => {
  setSession(null, null);
  useSignInPromptStore.getState().hide();
  window.history.replaceState(null, '', '/en/shop?tab=avatars');
});

describe('useRequireSession', () => {
  it('signed out: blocks and opens the prompt with a resume return path', () => {
    const { result } = renderHook(() => useRequireSession());
    let allowed = true;
    act(() => {
      allowed = result.current.requireSession({ resume: 'arc:avatar-fox' });
    });
    expect(allowed).toBe(false);
    expect(useSignInPromptStore.getState()).toMatchObject({
      open: true,
      returnTo: '/en/shop?tab=avatars&resume=arc%3Aavatar-fox',
    });
  });

  it('guest (anonymous id) is blocked too', () => {
    setSession(null, 'anon_abcd-1234');
    const { result } = renderHook(() => useRequireSession());
    expect(result.current.requireSession()).toBe(false);
  });

  it('signed in: allows and leaves the prompt closed', () => {
    setSession('tok', 'u1');
    const { result } = renderHook(() => useRequireSession());
    expect(result.current.requireSession({ resume: 'arc:a' })).toBe(true);
    expect(useSignInPromptStore.getState().open).toBe(false);
  });

  it('server cookie check counts while the token is being restored', () => {
    const { result } = renderHook(() => useRequireSession(true));
    expect(result.current.isSignedIn).toBe(true);
  });
});
