import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AgeDeclarationModal } from './AgeDeclarationModal';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('@/shared/i18n/useLanguage', () => ({
  useLanguage: () => ({ locale: 'en' }),
}));

function renderModal(
  overrides: Partial<Parameters<typeof AgeDeclarationModal>[0]> = {},
) {
  const props = {
    open: true,
    minimumAge: 18,
    locked: false,
    submitting: false,
    submitFailed: false,
    onSubmit: vi.fn(),
    onSignOut: vi.fn(),
    ...overrides,
  };
  render(<AgeDeclarationModal {...props} />);
  return props;
}

describe('AgeDeclarationModal', () => {
  it('starts with nothing preselected and has no close button', () => {
    renderModal();
    expect(
      (screen.getByTestId('age-prompt-month') as HTMLSelectElement).value,
    ).toBe('');
    expect(
      (screen.getByTestId('age-prompt-year') as HTMLSelectElement).value,
    ).toBe('');
    expect(screen.queryByLabelText('Close')).toBeNull();
  });

  it('requires both fields before submitting', () => {
    const props = renderModal();
    fireEvent.click(screen.getByTestId('age-prompt-submit'));
    expect(props.onSubmit).not.toHaveBeenCalled();
    expect(screen.getByTestId('age-prompt-error').textContent).toBe(
      'auth.ageGate.required',
    );
  });

  it('submits the chosen month and year', () => {
    const props = renderModal();
    fireEvent.change(screen.getByTestId('age-prompt-month'), {
      target: { value: '4' },
    });
    fireEvent.change(screen.getByTestId('age-prompt-year'), {
      target: { value: '1990' },
    });
    fireEvent.click(screen.getByTestId('age-prompt-submit'));
    expect(props.onSubmit).toHaveBeenCalledWith({
      birthYear: 1990,
      birthMonth: 4,
    });
  });

  it('shows the locked state with sign out only', () => {
    const props = renderModal({ locked: true });
    expect(screen.getByTestId('age-prompt-locked')).toBeTruthy();
    expect(screen.queryByTestId('age-prompt-submit')).toBeNull();
    fireEvent.click(screen.getByTestId('age-prompt-sign-out'));
    expect(props.onSignOut).toHaveBeenCalled();
  });

  it('shows a save error', () => {
    renderModal({ submitFailed: true });
    expect(screen.getByTestId('age-prompt-error').textContent).toBe(
      'auth.ageGate.error',
    );
  });
});
