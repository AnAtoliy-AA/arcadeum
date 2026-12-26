import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { TodayData } from '../model/useTodayData';

const claimAction = vi.fn();
let data: TodayData;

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
    games: '/en/games',
    wallet: '/en/wallet',
    gameDetail: (id: string) => `/en/games/${id}`,
  }),
}));
vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string>) =>
      params ? `${key}|${Object.values(params).join(',')}` : key,
  }),
}));
vi.mock('@/features/daily-challenges/actions', () => ({
  claimDailyChallenge: (...a: unknown[]) => claimAction(...a),
}));
vi.mock('../model/useTodayData', () => ({ useTodayData: () => data }));
vi.mock('./ReminderOptIn', () => ({
  ReminderOptIn: () => <div data-testid="reminder-stub" />,
}));

import { TodayCard } from './TodayCard';

const challenge = (over: Record<string, unknown> = {}) => ({
  challengeId: 'c1',
  type: 'win',
  gameId: 'chess_v1',
  description: 'Win a chess game',
  targetCount: 1,
  progress: 0,
  completed: false,
  claimed: false,
  rewardType: 'coins',
  rewardAmount: 25,
  ...over,
});

const base = (over: Partial<TodayData> = {}): TodayData => ({
  phase: 'ready',
  token: 'tok',
  refresh: vi.fn(),
  reward: {
    canClaim: false,
    nextDay: 4,
    currentStreak: 3,
    nextRewardCoins: 55,
    nextRewardGems: 0,
    nextResetAt: '2030-01-01T00:00:00Z',
    freezeTokens: 0,
    canUseFreeze: false,
  },
  challenges: {
    date: '2030-01-01',
    allCompleted: false,
    nextResetAt: '2030-01-02T00:00:00Z',
    challenges: [
      challenge(),
      challenge({ challengeId: 'c2', completed: true }),
    ],
  },
  ...over,
});

describe('TodayCard', () => {
  beforeEach(() => claimAction.mockReset());

  it('renders nothing while loading or on error', () => {
    data = base({ phase: 'loading' });
    const { container, rerender } = render(<TodayCard />);
    expect(container.innerHTML).toBe('');
    data = base({ phase: 'error' });
    rerender(<TodayCard />);
    expect(container.innerHTML).toBe('');
  });

  it('guests get a no-sign-up play CTA', () => {
    data = base({ phase: 'guest', token: null });
    render(<TodayCard />);
    expect(screen.getByTestId('today-card').dataset.phase).toBe('guest');
    expect(screen.getByRole('link').getAttribute('href')).toBe('/en/games');
    expect(screen.queryByTestId('reminder-stub')).toBeNull();
  });

  it('shows streak, progress, next challenge and links play to its game', () => {
    data = base();
    render(<TodayCard />);
    expect(screen.getByTestId('today-streak').textContent).toContain('3');
    expect(screen.getByTestId('today-freeze').textContent).toContain(
      'freezeHint',
    );
    expect(screen.getByTestId('today-next-challenge').textContent).toContain(
      'Win a chess game',
    );
    expect(
      screen.getByTestId('today-play').closest('a')?.getAttribute('href'),
    ).toBe('/en/games/chess_v1');
    expect(screen.getByTestId('reminder-stub')).toBeTruthy();
  });

  it('explains the freeze when a token is held', () => {
    const d = base();
    d.reward = { ...d.reward!, freezeTokens: 1 };
    data = d;
    render(<TodayCard />);
    expect(screen.getByTestId('today-freeze').textContent).toContain(
      'freezeReady',
    );
  });

  it('claims a finished challenge and refreshes', async () => {
    const d = base();
    d.challenges!.challenges = [challenge({ completed: true })];
    data = d;
    claimAction.mockResolvedValue({ ok: true, result: {} });
    render(<TodayCard />);
    fireEvent.click(screen.getByTestId('today-claim-challenge'));
    await waitFor(() => expect(d.refresh).toHaveBeenCalled());
    expect(claimAction).toHaveBeenCalledWith('c1', '2030-01-01');
  });

  it('shows an error when the claim fails', async () => {
    const d = base();
    d.challenges!.challenges = [challenge({ completed: true })];
    data = d;
    claimAction.mockResolvedValue({ ok: false, code: 'x' });
    render(<TodayCard />);
    fireEvent.click(screen.getByTestId('today-claim-challenge'));
    await screen.findByRole('alert');
    expect(d.refresh).not.toHaveBeenCalled();
  });

  it('celebrates when everything is done and claimed', () => {
    const d = base();
    d.challenges!.challenges = [challenge({ completed: true, claimed: true })];
    data = d;
    render(<TodayCard />);
    expect(screen.getByTestId('today-all-done')).toBeTruthy();
    expect(screen.queryByTestId('today-play')).toBeNull();
  });
});
