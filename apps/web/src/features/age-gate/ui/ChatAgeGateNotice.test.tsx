import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ChatAgeGateNotice } from './ChatAgeGateNotice';
import type { ChatAgeGate } from '../model/useChatAgeGate';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('@/shared/i18n/useLanguage', () => ({
  useLanguage: () => ({ locale: 'en' }),
}));

const gate = (overrides: Partial<ChatAgeGate>): ChatAgeGate => ({
  state: 'allowed',
  submitting: false,
  submitFailed: false,
  confirm: vi.fn().mockResolvedValue(undefined),
  ...overrides,
});

describe('ChatAgeGateNotice', () => {
  it('renders nothing when chat is allowed or loading', () => {
    const { container, rerender } = render(
      <ChatAgeGateNotice gate={gate({ state: 'allowed' })} />,
    );
    expect(container.textContent).toBe('');
    rerender(<ChatAgeGateNotice gate={gate({ state: 'loading' })} />);
    expect(container.textContent).toBe('');
  });

  it('explains when chat is blocked', () => {
    render(<ChatAgeGateNotice gate={gate({ state: 'blocked' })} />);
    expect(screen.getByTestId('chat-age-blocked').textContent).toBe(
      'auth.ageGate.restricted.chat',
    );
  });

  it('asks guests to confirm month and year', () => {
    const g = gate({ state: 'needs_confirmation' });
    render(<ChatAgeGateNotice gate={g} />);
    fireEvent.click(screen.getByTestId('chat-age-submit'));
    expect(g.confirm).not.toHaveBeenCalled();
    fireEvent.change(screen.getByTestId('chat-age-month'), {
      target: { value: '2' },
    });
    fireEvent.change(screen.getByTestId('chat-age-year'), {
      target: { value: '1995' },
    });
    fireEvent.click(screen.getByTestId('chat-age-submit'));
    expect(g.confirm).toHaveBeenCalledWith({ birthYear: 1995, birthMonth: 2 });
  });
});
