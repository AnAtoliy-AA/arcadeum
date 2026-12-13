import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const state = { allowed: true, gpc: false };
const setCategory = vi.fn();
vi.mock('@/features/consent/api', () => ({
  useConsentAllowed: () => state.allowed,
  useGpc: () => state.gpc,
  setCategory: (...args: unknown[]) => setCategory(...args),
}));

import { PrivacyChoices } from './PrivacyChoices';

describe('PrivacyChoices', () => {
  beforeEach(() => {
    state.allowed = true;
    state.gpc = false;
    setCategory.mockReset();
  });

  it('offers the opt-out and records it in the consent store', () => {
    render(<PrivacyChoices />);
    fireEvent.click(screen.getByTestId('privacy-choices-optout'));
    expect(setCategory).toHaveBeenCalledWith('sale_sharing', false);
  });

  it('shows the opted-out state without a button', () => {
    state.allowed = false;
    render(<PrivacyChoices />);
    expect(screen.queryByTestId('privacy-choices-optout')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(/opted out/i);
  });

  it('treats a Global Privacy Control signal as an opt-out', () => {
    state.gpc = true;
    render(<PrivacyChoices />);
    expect(screen.getByTestId('privacy-choices-gpc')).toBeInTheDocument();
    expect(screen.queryByTestId('privacy-choices-optout')).toBeNull();
  });
});
