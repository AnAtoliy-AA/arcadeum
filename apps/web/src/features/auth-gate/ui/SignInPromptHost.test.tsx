import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

import { SignInPromptHost } from './SignInPromptHost';
import { useSignInPromptStore } from '../store/signInPromptStore';

beforeEach(() => {
  useSignInPromptStore.getState().hide();
  window.sessionStorage.clear();
});

describe('SignInPromptHost', () => {
  it('renders nothing until a purchase asks for a session', () => {
    render(<SignInPromptHost />);
    expect(screen.queryByTestId('sign-in-required')).toBeNull();
  });

  it('links to sign-in with the return path and closes on click', () => {
    render(<SignInPromptHost />);
    act(() => useSignInPromptStore.getState().show('/en/shop?resume=arc%3Aa'));
    const cta = screen.getByTestId('sign-in-required-cta');
    expect(cta.getAttribute('href')).toBe(
      `/auth?returnTo=${encodeURIComponent('/en/shop?resume=arc%3Aa')}`,
    );
    fireEvent.click(cta);
    expect(useSignInPromptStore.getState().open).toBe(false);
    expect(window.sessionStorage.getItem('arcadeum.auth.returnTo')).toBe(
      '/en/shop?resume=arc%3Aa',
    );
  });

  it('cancel is a secondary (outline) action and closes the prompt', () => {
    render(<SignInPromptHost />);
    act(() => useSignInPromptStore.getState().show('/en/shop'));
    const cancel = screen.getByTestId('sign-in-required-cancel');
    expect(cancel.className).not.toContain('bg-[var(--primary)]');
    fireEvent.click(cancel);
    expect(useSignInPromptStore.getState().open).toBe(false);
  });
});
