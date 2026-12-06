import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const replace = vi.fn();
const refresh = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, refresh }),
}));

import { useAuthReturnRedirect } from './useAuthReturnRedirect';

beforeEach(() => {
  replace.mockReset();
  refresh.mockReset();
  window.sessionStorage.clear();
});

describe('useAuthReturnRedirect', () => {
  it('returns to the shop item once the user has signed in', () => {
    window.history.replaceState(
      null,
      '',
      `/en/auth?returnTo=${encodeURIComponent('/en/shop?resume=arc%3Aa')}`,
    );
    const { rerender } = renderHook(({ s }) => useAuthReturnRedirect(s), {
      initialProps: { s: false },
    });
    expect(replace).not.toHaveBeenCalled();
    rerender({ s: true });
    expect(replace).toHaveBeenCalledWith('/en/shop?resume=arc%3Aa');
  });

  it('ignores open-redirect targets', () => {
    window.history.replaceState(
      null,
      '',
      `/en/auth?returnTo=${encodeURIComponent('//evil.example')}`,
    );
    renderHook(() => useAuthReturnRedirect(true));
    expect(replace).not.toHaveBeenCalled();
  });

  it('plain /auth clears a stale return target', () => {
    window.sessionStorage.setItem('arcadeum.auth.returnTo', '/en/shop');
    window.history.replaceState(null, '', '/en/auth');
    renderHook(() => useAuthReturnRedirect(true));
    expect(replace).not.toHaveBeenCalled();
  });

  it('leaves OAuth callbacks to useOAuth', () => {
    window.sessionStorage.setItem('arcadeum.auth.returnTo', '/en/shop');
    window.history.replaceState(null, '', '/en/auth/callback?code=c&state=s');
    renderHook(() => useAuthReturnRedirect(true));
    expect(replace).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem('arcadeum.auth.returnTo')).toBe(
      '/en/shop',
    );
  });
});
