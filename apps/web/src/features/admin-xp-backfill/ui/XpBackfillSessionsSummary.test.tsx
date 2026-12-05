import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { XpBackfillSessionsSummary } from './XpBackfillSessionsSummary';
import { adminXpBackfillEn } from '@/shared/i18n/messages/pages/admin-xp-backfill/en';
import type { XpBackfillSessionSummary } from '../server/admin-xp-backfill.actions';

const base: XpBackfillSessionSummary = {
  dryRun: true,
  scannedSessions: 0,
  creditedSessions: 0,
  playerResults: 0,
  players: 0,
  totalXp: 0,
  failures: 0,
  oldestSession: null,
  newestSession: null,
  skipped: {},
  byGame: [],
  perPlayer: [],
};

const labels = adminXpBackfillEn.sessions;

describe('XpBackfillSessionsSummary', () => {
  it('shows the empty state when nothing needs crediting', () => {
    render(<XpBackfillSessionsSummary summary={base} labels={labels} />);
    expect(screen.getByText(labels.none)).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('renders per-game rows, totals, date range and skip reasons', () => {
    render(
      <XpBackfillSessionsSummary
        labels={labels}
        summary={{
          ...base,
          scannedSessions: 5,
          creditedSessions: 3,
          players: 2,
          playerResults: 6,
          totalXp: 420,
          oldestSession: '2026-09-01T10:00:00.000Z',
          newestSession: '2026-11-20T10:00:00.000Z',
          skipped: { not_finished: 2, aborted: 0 },
          byGame: [
            {
              gameId: 'chess_v1',
              sessions: 3,
              playerResults: 6,
              alreadyInStats: 1,
              wins: 3,
              losses: 2,
              draws: 1,
              xp: 420,
            },
          ],
        }}
      />,
    );
    expect(screen.getByText('chess_v1')).toBeInTheDocument();
    expect(screen.getByText('3 / 2 / 1')).toBeInTheDocument();
    expect(screen.getAllByText('420')).toHaveLength(2);
    expect(screen.getByText('2026-09-01 - 2026-11-20')).toBeInTheDocument();
    expect(screen.getByText('not_finished: 2')).toBeInTheDocument();
    expect(screen.queryByText(/aborted/)).toBeNull();
    expect(screen.queryByText(labels.failures)).toBeNull();
  });

  it('surfaces failed writes', () => {
    render(
      <XpBackfillSessionsSummary
        labels={labels}
        summary={{ ...base, failures: 2 }}
      />,
    );
    expect(screen.getByText(labels.failures)).toBeInTheDocument();
  });
});
