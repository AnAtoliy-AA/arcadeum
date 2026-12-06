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

  it('keeps Continue disabled with a hint until both fields are chosen', () => {
    const props = renderModal();
    const submit = screen.getByTestId('age-prompt-submit');
    expect(submit).toBeDisabled();
    const hint = screen.getByTestId('age-prompt-hint');
    expect(hint.textContent).toBe('auth.ageGate.promptChooseBoth');
    expect(submit.getAttribute('aria-describedby')).toBe(hint.id);
    fireEvent.click(submit);
    expect(props.onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByTestId('age-prompt-month'), {
      target: { value: '4' },
    });
    expect(submit).toBeDisabled();
    fireEvent.change(screen.getByTestId('age-prompt-year'), {
      target: { value: '1990' },
    });
    expect(submit).not.toBeDisabled();
    expect(screen.queryByTestId('age-prompt-hint')).toBeNull();
  });

  it('focuses the month select when it opens', () => {
    renderModal();
    expect(document.activeElement).toBe(screen.getByTestId('age-prompt-month'));
  });

  it('lists recent years first and localized month names', () => {
    renderModal();
    const year = screen.getByTestId('age-prompt-year') as HTMLSelectElement;
    const thisYear = new Date().getUTCFullYear();
    expect(year.options[1].value).toBe(String(thisYear));
    expect(Number(year.options[2].value)).toBe(thisYear - 1);
    const month = screen.getByTestId('age-prompt-month') as HTMLSelectElement;
    expect(month.options[1].textContent).toBe('January');
  });

  it('offers sign out as a secondary text action', () => {
    const props = renderModal();
    const signOut = screen.getByTestId('age-prompt-sign-out');
    expect(signOut.className).toContain('underline-offset-4');
    fireEvent.click(signOut);
    expect(props.onSignOut).toHaveBeenCalled();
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
