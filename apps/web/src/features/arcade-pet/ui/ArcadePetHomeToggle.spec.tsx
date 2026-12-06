import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { mockUseTranslation } from '../test/mock-translation';
import { ArcadePetHomeToggle } from './ArcadePetHomeToggle';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => mockUseTranslation(),
}));

describe('ArcadePetHomeToggle', () => {
  it('explains what resting at home does when pets are outside', () => {
    const onToggle = vi.fn();
    render(<ArcadePetHomeToggle isAtHome={false} onToggle={onToggle} />);
    const btn = screen.getByTestId('arcade-pet-home-toggle-btn');
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByTestId('arcade-pet-home-toggle-label'),
    ).toHaveTextContent('Rest at home');
    expect(screen.getByTestId('arcade-pet-home-toggle-hint')).toHaveTextContent(
      'growth pauses and hunger drops slower',
    );
    expect(
      screen.queryByTestId('arcade-pet-home-toggle-action'),
    ).not.toBeInTheDocument();
    fireEvent.click(btn);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('shows the resting state with a wake up action when at home', () => {
    const onToggle = vi.fn();
    render(<ArcadePetHomeToggle isAtHome onToggle={onToggle} />);
    const btn = screen.getByTestId('arcade-pet-home-toggle-btn');
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByTestId('arcade-pet-home-toggle-label'),
    ).toHaveTextContent('Resting at home');
    expect(
      screen.getByTestId('arcade-pet-home-toggle-action'),
    ).toHaveTextContent('Wake up');
    fireEvent.click(btn);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('never clips: fixed-height utilities are absent and text can wrap', () => {
    render(<ArcadePetHomeToggle isAtHome={false} onToggle={vi.fn()} />);
    const btn = screen.getByTestId('arcade-pet-home-toggle-btn');
    expect(btn.className).toContain('h-auto');
    expect(btn.className).toContain('w-full');
    expect(btn.className).toContain('shrink-0');
    expect(btn.className).not.toMatch(/(^|\s)h-(8|9|10)(\s|$)/);
    expect(
      screen.getByTestId('arcade-pet-home-toggle-hint').className,
    ).toContain('break-words');
  });
});
