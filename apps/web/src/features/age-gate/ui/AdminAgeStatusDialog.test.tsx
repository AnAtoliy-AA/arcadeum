import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminAgeStatusDialog } from './AdminAgeStatusDialog';
import type { AdminAgeStatus } from '../api';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('@/shared/i18n/useLanguage', () => ({
  useLanguage: () => ({ locale: 'en' }),
}));

const fetchAdminAgeStatus = vi.fn();
const resetAdminAgeStatus = vi.fn();
vi.mock('../api', () => ({
  fetchAdminAgeStatus: (id: string) => fetchAdminAgeStatus(id),
  resetAdminAgeStatus: (id: string) => resetAdminAgeStatus(id),
}));

const declared: AdminAgeStatus = {
  userId: 'u1',
  mode: 'adults_only',
  declared: true,
  band: 'adult',
  minimumAge: 18,
  capabilities: {
    account: true,
    chat_public: true,
    chat_friends: true,
    public_profile: true,
    public_activity: true,
    purchases: true,
    crypto: true,
    prize_tournaments: true,
    marketing: true,
  },
  chatScope: 'all',
  birthYear: 1990,
  birthMonth: 4,
  age: 36,
  declaredAt: '2026-01-01T00:00:00.000Z',
  source: 'registration',
  countryCode: 'de',
  consentAge: 16,
};

describe('AdminAgeStatusDialog', () => {
  beforeEach(() => {
    fetchAdminAgeStatus.mockReset();
    resetAdminAgeStatus.mockReset();
  });

  it('loads and shows the age details', async () => {
    fetchAdminAgeStatus.mockResolvedValue(declared);
    render(<AdminAgeStatusDialog userId="u1" onClose={vi.fn()} />);
    expect(screen.getByTestId('admin-age-loading')).toBeTruthy();
    await waitFor(() => screen.getByTestId('admin-age-details'));
    const text = screen.getByTestId('admin-age-details').textContent ?? '';
    expect(text).toContain('04/1990');
    expect(text).toContain('DE');
    expect(text).toContain('auth.ageGate.admin.bands.adult');
  });

  it('shows an error state', async () => {
    fetchAdminAgeStatus.mockRejectedValue(new Error('boom'));
    render(<AdminAgeStatusDialog userId="u1" onClose={vi.fn()} />);
    await waitFor(() => screen.getByTestId('admin-age-error'));
  });

  it('resets the declaration', async () => {
    fetchAdminAgeStatus.mockResolvedValue(declared);
    resetAdminAgeStatus.mockResolvedValue({
      ...declared,
      declared: false,
      band: 'undeclared',
      birthYear: null,
      birthMonth: null,
      age: null,
      source: null,
      declaredAt: null,
    });
    render(<AdminAgeStatusDialog userId="u1" onClose={vi.fn()} />);
    await waitFor(() => screen.getByTestId('admin-age-reset'));
    fireEvent.click(screen.getByTestId('admin-age-reset'));
    await waitFor(() =>
      expect(screen.getByTestId('admin-age-details').textContent).toContain(
        'auth.ageGate.admin.bands.undeclared',
      ),
    );
    expect(resetAdminAgeStatus).toHaveBeenCalledWith('u1');
    expect(screen.queryByTestId('admin-age-reset')).toBeNull();
  });
});
