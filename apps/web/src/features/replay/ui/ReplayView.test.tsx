import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReplayView } from './ReplayView';
import { useReplayStore } from '../store/replayStore';
import type { ReplayDetail } from '../lib/types';
import {
  fixtureToLegacyReplay,
  fixtureToReplay,
  type ReplayFixture,
} from '../lib/__fixtures__/fixture.types';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string | number>) =>
      params ? `${key}:${JSON.stringify(params)}` : key,
  }),
}));
vi.mock('@/shared/i18n/useLanguage', () => ({
  useLanguage: () => ({ locale: 'en', messages: {} }),
}));
vi.mock('next/navigation', () => ({
  useParams: () => ({ locale: 'en' }),
}));
vi.mock('@/shared/ui/PlayerAvatar', () => ({
  EquippedPlayerAvatar: ({ name }: { name: string }) => (
    <span data-testid="avatar">{name}</span>
  ),
}));

function fixture(gameId: string): ReplayFixture {
  return JSON.parse(
    readFileSync(join(__dirname, `../lib/__fixtures__/${gameId}.json`), 'utf8'),
  ) as ReplayFixture;
}

function show(replay: ReplayDetail) {
  act(() => useReplayStore.getState().loadReplay(replay));
  return render(<ReplayView replay={replay} />);
}

function marks(): string[] {
  return screen
    .getAllByRole('gridcell')
    .map((c) => c.getAttribute('data-symbol') ?? '')
    .filter(Boolean);
}

const key = (k: string) => fireEvent.keyDown(window, { key: k });

beforeEach(() => useReplayStore.getState().reset());
afterEach(() => useReplayStore.getState().reset());

describe('ReplayView: tic-tac-toe', () => {
  const replay = fixtureToReplay(fixture('tic_tac_toe_v1'));

  it('starts on the empty board and shows marks as moves are stepped', () => {
    show(replay);
    expect(screen.getByTestId('replay-move-caption')).toHaveTextContent(
      'games.replay.viewer.startPosition',
    );
    expect(marks()).toHaveLength(0);

    act(() => key('ArrowRight'));
    act(() => key('ArrowRight'));

    expect(marks()).toHaveLength(2);
    expect(screen.getByTestId('replay-move-caption')).toHaveTextContent(
      '"current":2',
    );
    expect(screen.getByTestId('replay-move-caption')).toHaveTextContent(
      'games.replay.viewer.actions.mark',
    );
  });

  it('supports Home/End/ArrowLeft and Space shortcuts', () => {
    show(replay);
    const total = replay.frames?.length ?? 0;

    act(() => key('End'));
    expect(useReplayStore.getState().currentStep).toBe(total);
    expect(marks()).toHaveLength(total);

    act(() => key('ArrowLeft'));
    expect(useReplayStore.getState().currentStep).toBe(total - 1);

    act(() => key('Home'));
    expect(useReplayStore.getState().currentStep).toBe(0);

    act(() => key(' '));
    expect(useReplayStore.getState().isPlaying).toBe(true);
    act(() => key(' '));
    expect(useReplayStore.getState().isPlaying).toBe(false);
  });

  it('ignores shortcuts while typing in a field', () => {
    show(replay);
    const input = document.createElement('input');
    document.body.appendChild(input);
    act(() => {
      fireEvent.keyDown(input, { key: 'ArrowRight' });
    });
    expect(useReplayStore.getState().currentStep).toBe(0);
    input.remove();
  });

  it('jumps to a move from the move list', () => {
    show(replay);
    const list = screen.getByTestId('replay-move-list');
    fireEvent.click(within(list).getAllByRole('button')[4]);
    expect(useReplayStore.getState().currentStep).toBe(5);
    expect(within(list).getAllByRole('button')[4]).toHaveAttribute(
      'aria-current',
      'step',
    );
  });

  it('shows players with a neutral label for private accounts and the result', () => {
    show({
      ...replay,
      players: [
        {
          id: 'user-1',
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
      result: { winnerIds: [], isDraw: true },
    });
    const players = screen.getAllByTestId('replay-player');
    expect(players[0]).toHaveTextContent('home.activityFeed.hiddenPlayer');
    expect(players[1]).toHaveTextContent('home.activityFeed.bot');
    expect(screen.getByTestId('replay-result')).toHaveTextContent(
      'games.replay.viewer.draw',
    );
  });

  it('highlights the winner', () => {
    show({ ...replay, result: { winnerIds: ['user-1'], isDraw: false } });
    const [winner, loser] = screen.getAllByTestId('replay-player');
    expect(winner).toHaveAttribute('data-winner', 'true');
    expect(loser).not.toHaveAttribute('data-winner');
    expect(screen.getByTestId('replay-result')).toHaveTextContent(
      'games.replay.header.winner',
    );
  });
});

describe('ReplayView: every game renders its board at every end', () => {
  const BOARD: Record<string, string> = {
    tic_tac_toe_v1: 'replay-board-tic-tac-toe',
    chess_v1: 'replay-board-chess',
    checkers_v1: 'replay-board-checkers',
    go_v1: 'replay-board-go',
    sea_battle_v1: 'replay-board-sea-battle',
    backgammon_v1: 'replay-board-backgammon',
    pachisi_v1: 'replay-board-race',
    cat_dash_v1: 'replay-board-race',
    critical_v1: 'replay-board-table',
    cascade_v1: 'replay-board-table',
    hearts_v1: 'replay-board-table',
    spades_v1: 'replay-board-table',
    texas_holdem_v1: 'replay-board-table',
    tower_defense_v1: 'replay-board-tower-defense',
  };
  for (const [gameId, testId] of Object.entries(BOARD)) {
    it(gameId, () => {
      show(fixtureToReplay(fixture(gameId)));
      expect(screen.getByTestId(testId)).toBeInTheDocument();
      act(() => key('End'));
      expect(screen.getByTestId(testId)).toBeInTheDocument();
      expect(
        screen.queryByTestId('replay-unavailable'),
      ).not.toBeInTheDocument();
    });
  }
});

describe('ReplayView: tower defense', () => {
  const replay = fixtureToReplay(fixture('tower_defense_v1'));

  it('starts with an empty map and shows towers as moves are stepped', () => {
    show(replay);
    expect(screen.queryAllByTestId(/^replay-td-tower-/)).toHaveLength(0);
    expect(screen.getByTestId('replay-td-base')).toHaveTextContent('20/20');
    act(() => key('ArrowRight'));
    expect(screen.getAllByTestId(/^replay-td-tower-/)).toHaveLength(1);
    act(() => key('ArrowRight'));
    expect(screen.getAllByTestId(/^replay-td-tower-/).length).toBeGreaterThan(
      0,
    );
  });

  it('jumps to the last move: every tower and the finished game are shown', () => {
    show(replay);
    act(() => key('End'));
    const last = replay.frames?.at(-1)?.snapshot;
    if (last?.kind !== 'tower_defense') throw new Error('bad fixture');
    expect(screen.getAllByTestId(/^replay-td-tower-/)).toHaveLength(
      last.towers.length,
    );
    expect(screen.getByTestId('replay-td-base')).toHaveTextContent(
      `${last.baseHealth}/${last.maxBaseHealth}`,
    );
    expect(
      within(screen.getByTestId('replay-board-tower-defense')).getByText(
        'games.tower_defense_v1.gameOver.won',
      ),
    ).toBeInTheDocument();
  });

  it('labels every tile for screen readers', () => {
    show(replay);
    act(() => key('End'));
    const cells = screen.getAllByRole('gridcell');
    expect(cells).toHaveLength(10 * 7);
    expect(cells.every((c) => c.getAttribute('aria-label'))).toBe(true);
  });
});

describe('ReplayView: older replays', () => {
  it('rebuilds a legacy tic-tac-toe replay move by move', () => {
    show(fixtureToLegacyReplay(fixture('tic_tac_toe_v1')));
    act(() => key('ArrowRight'));
    act(() => key('ArrowRight'));
    expect(marks()).toHaveLength(2);
  });

  it('shows the final position with a notice when moves were not kept', () => {
    show(fixtureToLegacyReplay(fixture('pachisi_v1')));
    expect(screen.getByTestId('replay-final-only')).toBeInTheDocument();
    expect(screen.getByTestId('replay-board-race')).toBeInTheDocument();
    expect(screen.queryByTestId('replay-controls')).not.toBeInTheDocument();
  });

  it('explains when a replay cannot be shown instead of an empty board', () => {
    const replay = fixtureToLegacyReplay(fixture('tic_tac_toe_v1'));
    show({ ...replay, initialState: {} });
    expect(screen.getByTestId('replay-unavailable')).toHaveTextContent(
      'games.replay.viewer.unavailableTitle',
    );
    expect(screen.queryByRole('gridcell')).not.toBeInTheDocument();
  });
});
