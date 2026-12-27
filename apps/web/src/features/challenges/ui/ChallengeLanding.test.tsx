import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const push = vi.fn();
const accept = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next/link', () => ({
  default: ({
    href,
    children,
  }: {
    href: string;
    children: React.ReactNode;
  }) => <a href={href}>{children}</a>,
}));
vi.mock('@/shared/config/useRoutes', () => ({
  useRoutes: () => ({
    gameRoom: (id: string) => `/en/rooms/${id}`,
    gameDetail: (id: string) => `/en/games/${id}`,
    games: '/en/games',
  }),
}));
vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string>) =>
      params ? `${key}|${Object.values(params).join(',')}` : key,
  }),
}));
vi.mock('@/shared/analytics/funnel', () => ({
  trackSocialInviteLanded: vi.fn(),
}));
vi.mock('../api', () => ({
  challengesApi: { accept: (...args: unknown[]) => accept(...args) },
}));

import { ChallengeLanding } from './ChallengeLanding';

const open = {
  gameId: 'chess_v1',
  status: 'open' as const,
  inviterName: 'Ada',
  expiresAt: '2030-01-01T00:00:00.000Z',
};

describe('ChallengeLanding', () => {
  beforeEach(() => {
    push.mockReset();
    accept.mockReset();
  });

  it('names the inviter and joins the room with the invite code', async () => {
    accept.mockResolvedValue({
      roomId: 'r1',
      gameId: 'chess_v1',
      inviteCode: 'ABCD',
    });
    render(<ChallengeLanding token="tok" gameName="Chess" preview={open} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'titleNamed|Chess,Ada',
    );
    fireEvent.click(screen.getByTestId('challenge-accept'));
    await waitFor(() => expect(push).toHaveBeenCalled());
    expect(push.mock.calls[0][0]).toContain('/en/rooms/r1?');
    expect(push.mock.calls[0][0]).toContain('inviteCode=ABCD');
  });

  it('uses the anonymous title for guest inviters', () => {
    render(
      <ChallengeLanding
        token="tok"
        gameName="Chess"
        preview={{ ...open, inviterName: null }}
      />,
    );
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'titleAnon',
    );
  });

  it('shows an error and stays on the page when joining fails', async () => {
    accept.mockRejectedValue(new Error('boom'));
    render(<ChallengeLanding token="tok" gameName="Chess" preview={open} />);
    fireEvent.click(screen.getByTestId('challenge-accept'));
    await screen.findByTestId('challenge-error');
    expect(push).not.toHaveBeenCalled();
  });

  it.each([
    ['ended', 'endedTitle'],
    ['expired', 'expiredTitle'],
  ] as const)('renders the %s state with a play CTA', (status, title) => {
    render(
      <ChallengeLanding
        token="tok"
        gameName="Chess"
        preview={{ ...open, status }}
      />,
    );
    expect(screen.queryByTestId('challenge-accept')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      title,
    );
    expect(screen.getByRole('link').getAttribute('href')).toBe(
      '/en/games/chess_v1',
    );
  });

  it('renders not found for unknown links', () => {
    render(<ChallengeLanding token="tok" gameName="" preview={null} />);
    expect(screen.getByTestId('challenge-landing').dataset.status).toBe(
      'missing',
    );
    expect(screen.getByRole('link').getAttribute('href')).toBe('/en/games');
  });
});
