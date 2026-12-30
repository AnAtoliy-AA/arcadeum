import { describe, it, expect, beforeEach, vi } from 'vitest';
import { utcDateKey } from '../lib/daily';
import { SUITS, type Card, type SolitaireState } from '../types';

const { addScore } = vi.hoisted(() => ({ addScore: vi.fn() }));

vi.mock('@/features/stats/store/soloScoreStore', () => ({
  useSoloScoreStore: { getState: () => ({ addScore }) },
}));
vi.mock('@/features/stats/store/statsStore', () => ({
  useLocalStatsStore: {
    getState: () => ({
      recordGameResult: vi.fn().mockResolvedValue(undefined),
    }),
  },
}));

import { useSolitaireStore } from './solitaireStore';

const card = (suit: Card['suit'], rank: number): Card => ({
  id: `${suit}-${rank}`,
  suit,
  rank,
  faceUp: true,
});

/** One move from winning: only the King of clubs is left, on the waste pile. */
function oneMoveFromWinning(base: SolitaireState): SolitaireState {
  const full = (suit: Card['suit'], count: number) =>
    Array.from({ length: count }, (_, i) => card(suit, i + 1));
  return {
    ...base,
    stock: [],
    waste: [card('clubs', 13)],
    foundations: SUITS.map((suit) => full(suit, suit === 'clubs' ? 12 : 13)),
    tableau: Array.from({ length: 7 }, () => []),
  };
}

const clubsFoundation = SUITS.indexOf('clubs');

describe('solitaire store: deals', () => {
  beforeEach(() => {
    addScore.mockClear();
    useSolitaireStore.getState().newGame();
    useSolitaireStore.getState().setDrawMode('draw1');
  });

  it('starts an ordinary game as a random deal', () => {
    expect(useSolitaireStore.getState().game.dailyDate).toBeUndefined();
  });

  it("deals today's shared deal and resets the run", () => {
    useSolitaireStore.getState().draw();
    useSolitaireStore.getState().newDailyGame();

    const state = useSolitaireStore.getState();
    expect(state.game.dailyDate).toBe(utcDateKey());
    expect(state.game.moves).toBe(0);
    expect(state.history).toEqual([]);
    expect(state.usedUndo).toBe(false);
    expect(state.finishedAt).toBeNull();
  });

  it('gives every player the same cards for the same day', () => {
    useSolitaireStore.getState().newDailyGame();
    const first = useSolitaireStore.getState().game;
    useSolitaireStore.getState().newDailyGame();
    expect(useSolitaireStore.getState().game).toEqual(first);
  });

  it('keeps the chosen draw mode when starting a daily deal', () => {
    useSolitaireStore.getState().setDrawMode('draw3');
    useSolitaireStore.getState().newDailyGame();
    expect(useSolitaireStore.getState().game.drawMode).toBe('draw3');
  });

  it('goes back to a random deal from a daily one', () => {
    useSolitaireStore.getState().newDailyGame();
    useSolitaireStore.getState().newGame();
    expect(useSolitaireStore.getState().game.dailyDate).toBeUndefined();
  });
});

describe('solitaire store: draw mode lock', () => {
  beforeEach(() => {
    useSolitaireStore.getState().newGame();
    useSolitaireStore.getState().setDrawMode('draw1');
  });

  it('lets the draw mode change before the first move', () => {
    useSolitaireStore.getState().setDrawMode('draw3');
    expect(useSolitaireStore.getState().game.drawMode).toBe('draw3');
  });

  it('ignores a draw mode change once play has started', () => {
    useSolitaireStore.getState().draw();
    useSolitaireStore.getState().setDrawMode('draw3');
    expect(useSolitaireStore.getState().game.drawMode).toBe('draw1');
  });

  it('ignores a draw mode change after the game has finished', () => {
    useSolitaireStore.setState({ finishedAt: Date.now() });
    useSolitaireStore.getState().setDrawMode('draw3');
    expect(useSolitaireStore.getState().game.drawMode).toBe('draw1');
  });

  it('unlocks again on a new game', () => {
    useSolitaireStore.getState().draw();
    useSolitaireStore.getState().newGame();
    useSolitaireStore.getState().setDrawMode('draw3');
    expect(useSolitaireStore.getState().game.drawMode).toBe('draw3');
  });
});

describe('solitaire store: leaderboard board', () => {
  beforeEach(() => {
    addScore.mockClear();
    useSolitaireStore.getState().newGame();
    useSolitaireStore.getState().setDrawMode('draw1');
  });

  const winOnce = () => {
    const { game } = useSolitaireStore.getState();
    useSolitaireStore.setState({ game: oneMoveFromWinning(game) });
    useSolitaireStore
      .getState()
      .move(
        { kind: 'waste' },
        { kind: 'foundation', foundationIndex: clubsFoundation },
      );
  };

  it('records a Draw 1 win on the default board', () => {
    winOnce();
    expect(addScore).toHaveBeenCalledTimes(1);
    expect(addScore.mock.calls[0][0]).toMatchObject({
      gameId: 'solitaire_v1',
      difficulty: 'default',
      result: 'won',
    });
  });

  it('records a Draw 3 win on its own board', () => {
    useSolitaireStore.getState().setDrawMode('draw3');
    winOnce();
    expect(addScore.mock.calls[0][0]).toMatchObject({ difficulty: 'draw3' });
  });

  it("records a daily win on that day's board", () => {
    useSolitaireStore.getState().newDailyGame();
    winOnce();
    expect(addScore.mock.calls[0][0]).toMatchObject({
      difficulty: `daily-${utcDateKey()}`,
    });
  });

  it('records a Draw 3 daily win on the Draw 3 daily board', () => {
    useSolitaireStore.getState().setDrawMode('draw3');
    useSolitaireStore.getState().newDailyGame();
    winOnce();
    expect(addScore.mock.calls[0][0]).toMatchObject({
      difficulty: `daily-${utcDateKey()}-draw3`,
    });
  });
});
