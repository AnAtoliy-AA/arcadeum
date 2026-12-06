import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReplayCard } from './ReplayCard';
import type { ReplaySummary } from '@/features/replay/lib/types';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const t = (key: string, params?: Record<string, string | number>) =>
  params ? `${key}:${JSON.stringify(params)}` : key;

const replay: ReplaySummary = {
  replayId: 'rp-1',
  roomId: 'room-1',
  gameId: 'tic_tac_toe_v1',
  players: [
    {
      id: 'u1',
      displayName: '',
      actor: {
        kind: 'hidden',
        name: null,
        profileId: null,
        avatarId: null,
        frameId: null,
        role: null,
      },
    },
    { id: 'bot-2', displayName: 'Bot' },
  ],
  result: { winnerIds: ['u1'], isDraw: false },
  totalMoves: 9,
  durationMs: 9000,
  createdAt: '2026-11-29T12:00:00Z',
};

describe('ReplayCard', () => {
  it('shows the localized game name instead of the raw id', () => {
    render(<ReplayCard replay={replay} t={t} />);
    expect(screen.getByText('games.tic_tac_toe_v1.name')).toBeInTheDocument();
    expect(screen.queryByText(/tic tac toe/)).not.toBeInTheDocument();
  });

  it('uses neutral labels for private players and bots', () => {
    render(<ReplayCard replay={replay} t={t} />);
    expect(
      screen.getByText(
        'home.activityFeed.hiddenPlayer games.replay.viewer.vs home.activityFeed.bot',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/games\.replay\.card\.won:.*hiddenPlayer/),
    ).toBeInTheDocument();
  });
});
