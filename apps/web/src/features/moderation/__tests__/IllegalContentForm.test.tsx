import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ApiError } from '@/shared/lib/api-client';
import { translate } from './testUtils';
import { validateNotice, type NoticeForm } from '../lib/noticeValidation';
import { readDsaContact } from '@/shared/config/app-config';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: translate }),
}));
vi.mock('next/navigation', () => ({ useParams: () => ({ locale: 'fr' }) }));

const api = vi.hoisted(() => ({
  submitNotice: vi.fn(),
  noticeStatus: vi.fn(),
}));
vi.mock('../api', () => ({ moderationApi: api }));

import { IllegalContentForm } from '../ui/IllegalContentForm';

const valid: NoticeForm = {
  location: 'https://arcadeum.games/en/profile/x',
  reason: 'illegal_content',
  explanation: 'This profile publishes stolen personal data.',
  name: 'Jane',
  email: 'jane@example.com',
  isAuthority: false,
  goodFaith: true,
};

describe('validateNotice', () => {
  it('accepts a complete notice', () => {
    const r = validateNotice(valid);
    expect(r.ok && r.payload).toMatchObject({
      reason: 'illegal_content',
      name: 'Jane',
      goodFaith: true,
    });
  });

  it.each([
    [{ location: 'x' }, 'location'],
    [{ reason: '' as const }, 'reason'],
    [{ explanation: 'too short' }, 'explanation'],
    [{ name: '' }, 'contact'],
    [{ email: 'not-an-email' }, 'contact'],
    [{ goodFaith: false }, 'goodFaith'],
  ])('rejects %o with %s', (patch, error) => {
    expect(validateNotice({ ...valid, ...patch })).toEqual({
      ok: false,
      error,
    });
  });

  it('allows anonymous child safety notices', () => {
    const r = validateNotice({
      ...valid,
      reason: 'child_safety',
      name: '',
      email: '',
    });
    expect(r.ok).toBe(true);
    expect(r.ok && r.payload).not.toHaveProperty('email');
  });
});

describe('readDsaContact', () => {
  it('falls back to the privacy email and English', () => {
    expect(readDsaContact({}, 'privacy@x.test')).toEqual({
      email: 'privacy@x.test',
      languages: ['English'],
      responseTime: undefined,
      legalRepresentative: undefined,
    });
  });

  it('reads configured values', () => {
    expect(
      readDsaContact(
        {
          NEXT_PUBLIC_DSA_CONTACT_EMAIL: ' dsa@x.test ',
          NEXT_PUBLIC_DSA_CONTACT_LANGUAGES: 'English, Russian',
          NEXT_PUBLIC_DSA_RESPONSE_TIME: '3 business days',
        },
        'privacy@x.test',
      ),
    ).toMatchObject({
      email: 'dsa@x.test',
      languages: ['English', 'Russian'],
      responseTime: '3 business days',
    });
  });
});

function fill() {
  fireEvent.change(screen.getByTestId('notice-location'), {
    target: { value: valid.location },
  });
  fireEvent.click(screen.getByTestId('notice-reason'));
  fireEvent.click(screen.getByText('Other illegal content'));
  fireEvent.change(screen.getByTestId('notice-explanation'), {
    target: { value: valid.explanation },
  });
  fireEvent.change(screen.getByTestId('notice-name'), {
    target: { value: 'Jane' },
  });
  fireEvent.change(screen.getByTestId('notice-email'), {
    target: { value: 'jane@example.com' },
  });
}

describe('IllegalContentForm', () => {
  beforeEach(() => {
    api.submitNotice.mockReset();
    api.noticeStatus.mockReset();
  });

  it('requires the good faith confirmation', async () => {
    render(<IllegalContentForm appName="Arcadeum" />);
    fill();
    fireEvent.click(screen.getByTestId('notice-submit'));
    expect((await screen.findByTestId('notice-error')).textContent).toContain(
      'good faith',
    );
    expect(api.submitNotice).not.toHaveBeenCalled();
  });

  it('sends the notice with the page locale and shows the reference', async () => {
    api.submitNotice.mockResolvedValue({
      reference: 'N-ABCD2345',
      receivedAt: '2026-11-30T00:00:00.000Z',
    });
    render(<IllegalContentForm appName="Arcadeum" />);
    fill();
    fireEvent.click(screen.getByTestId('notice-good-faith'));
    fireEvent.click(screen.getByTestId('notice-submit'));
    expect((await screen.findByTestId('notice-success')).textContent).toContain(
      'N-ABCD2345',
    );
    expect(api.submitNotice).toHaveBeenCalledWith(
      expect.objectContaining({
        reason: 'illegal_content',
        goodFaith: true,
        locale: 'fr',
      }),
    );
    // The status lookup is pre-filled with the new reference.
    expect(
      (screen.getByTestId('notice-status-input') as HTMLInputElement).value,
    ).toBe('N-ABCD2345');
  });

  it('explains rate limiting', async () => {
    api.submitNotice.mockRejectedValue(new ApiError('limit', 429));
    render(<IllegalContentForm appName="Arcadeum" />);
    fill();
    fireEvent.click(screen.getByTestId('notice-good-faith'));
    fireEvent.click(screen.getByTestId('notice-submit'));
    await waitFor(() =>
      expect(screen.getByTestId('notice-error').textContent).toContain(
        'Too many notices',
      ),
    );
  });

  it('looks up a notice status', async () => {
    api.noticeStatus
      .mockResolvedValueOnce({
        reference: 'N-ABCD2345',
        status: 'actioned',
        outcome: 'action_taken',
        receivedAt: '2026-11-30T00:00:00.000Z',
        resolvedAt: null,
      })
      .mockRejectedValueOnce(new ApiError('nf', 404));
    render(<IllegalContentForm appName="Arcadeum" />);
    const input = screen.getByTestId('notice-status-input');
    fireEvent.change(input, { target: { value: 'n-abcd2345' } });
    fireEvent.submit(screen.getByTestId('notice-status-form'));
    expect(
      (await screen.findByTestId('notice-status-result')).textContent,
    ).toContain('Action taken');
    fireEvent.change(input, { target: { value: 'N-ZZZZZZZZ' } });
    fireEvent.submit(screen.getByTestId('notice-status-form'));
    await waitFor(() =>
      expect(screen.getByTestId('notice-status-result').textContent).toContain(
        'No notice found',
      ),
    );
  });
});
