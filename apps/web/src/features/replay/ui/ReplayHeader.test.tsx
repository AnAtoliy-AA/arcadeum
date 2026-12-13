import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReplayHeader } from './ReplayHeader';
import type { ReplayDetail } from '../lib/types';

vi.mock('@/shared/i18n/useLanguage', () => ({
  useLanguage: () => ({ locale: 'en', messages: {} }),
}));

const mockReplay: ReplayDetail = {
  replayId: 'rep-1',
  roomId: 'room-1',
  sessionId: 'sess-1',
  gameId: 'tic_tac_toe_v1',
  playerIds: ['p1', 'bot-2'],
  players: [
    { id: 'p1', displayName: 'Alice' },
    { id: 'bot-2', displayName: 'Bot' },
  ],
  initialState: {},
  actions: [],
  result: { winnerIds: [], isDraw: true },
  totalMoves: 9,
  durationMs: 9000,
  createdAt: '2026-11-29T12:00:00Z',
};

const t = vi.fn((key: string, params?: Record<string, string | number>) => {
  if (key === 'games.tic_tac_toe_v1.name') return 'Tic-Tac-Toe';
  if (key === 'games.replay.header.title') return `${params?.game} Replay`;
  if (key === 'games.replay.header.moves') return `${params?.count} moves`;
  if (key === 'games.replay.header.duration') {
    return `${params?.min}m ${params?.sec}s`;
  }
  return key;
});

describe('ReplayHeader', () => {
  it('shows the localized game name, not the raw game id', () => {
    render(<ReplayHeader replay={mockReplay} t={t} />);

    expect(screen.getByTestId('replay-title')).toHaveTextContent(
      'Tic-Tac-Toe Replay',
    );
    expect(screen.queryByText(/tic_tac_toe_v1/)).not.toBeInTheDocument();
  });

  it('shows the date as a separate subtitle with moves and duration', () => {
    render(<ReplayHeader replay={mockReplay} t={t} />);

    const date = screen.getByTestId('replay-date');
    expect(date).toHaveTextContent('November 29, 2026');
    expect(date).toHaveAttribute('dateTime', mockReplay.createdAt);
    expect(screen.getByTestId('replay-title')).not.toContainElement(date);
    expect(screen.getByText('9 moves')).toBeInTheDocument();
    expect(screen.getByText('0m 9s')).toBeInTheDocument();
  });

  it('falls back to a neutral name for unknown games', () => {
    render(
      <ReplayHeader replay={{ ...mockReplay, gameId: 'mystery_v9' }} t={t} />,
    );

    expect(screen.getByTestId('replay-title')).toHaveTextContent(
      'games.replay.viewer.unknownGame Replay',
    );
  });

  it('renders the share button with an icon and a label', () => {
    render(<ReplayHeader replay={mockReplay} t={t} />);

    const share = screen.getByTestId('replay-share');
    expect(share).toHaveTextContent('games.replay.share.button');
    expect(share.querySelector('svg')).toBeInTheDocument();
  });
});
