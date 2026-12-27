import { describe, expect, it } from 'vitest';
import {
  describePuzzleChange,
  squareName,
  type PuzzleView,
} from '../puzzleAnnouncement';

const view = (over: Partial<PuzzleView> = {}): PuzzleView => ({
  puzzleId: 'p1',
  phase: 'player',
  lastMove: null,
  hintMove: null,
  ...over,
});

describe('describePuzzleChange', () => {
  it('is silent on first render and for no change', () => {
    expect(describePuzzleChange(null, view())).toBeNull();
    expect(describePuzzleChange(view(), view())).toBeNull();
  });

  it('announces a correct move, the opponent reply and the solve', () => {
    expect(describePuzzleChange(view(), view({ phase: 'opponent' }))?.key).toBe(
      'correct',
    );
    const lastMove = {
      from: { file: 'f', rank: 8 },
      to: { file: 'f', rank: 7 },
    };
    expect(
      describePuzzleChange(
        view({ phase: 'opponent' }),
        view({ phase: 'player', lastMove }),
      ),
    ).toEqual({ key: 'opponentMoved', vars: { from: 'f8', to: 'f7' } });
    expect(describePuzzleChange(view(), view({ phase: 'solved' }))?.key).toBe(
      'solved',
    );
  });

  it('announces a wrong move, the solution and a retry', () => {
    expect(describePuzzleChange(view(), view({ phase: 'failed' }))?.key).toBe(
      'wrong',
    );
    expect(
      describePuzzleChange(
        view({ phase: 'failed' }),
        view({ phase: 'solution' }),
      )?.key,
    ).toBe('solution');
    expect(describePuzzleChange(view({ phase: 'failed' }), view())?.key).toBe(
      'retry',
    );
  });

  it('announces a new puzzle but not the initial load', () => {
    expect(
      describePuzzleChange(view({ phase: 'solved' }), view({ puzzleId: 'p2' }))
        ?.key,
    ).toBe('newPuzzle');
    expect(
      describePuzzleChange(
        view({ phase: 'waiting', puzzleId: null }),
        view({ puzzleId: 'p2' }),
      )?.key,
    ).toBe('newPuzzle');
    expect(
      describePuzzleChange(view(), view({ puzzleId: 'p2', phase: 'waiting' })),
    ).toBeNull();
  });

  it('announces a hint once with the square of the piece', () => {
    const hintMove = {
      from: { file: 'c', rank: 4 },
      to: { file: 'f', rank: 7 },
    };
    expect(describePuzzleChange(view(), view({ hintMove }))).toEqual({
      key: 'hint',
      vars: { square: 'c4' },
    });
    expect(
      describePuzzleChange(view({ hintMove }), view({ hintMove })),
    ).toBeNull();
  });

  it('names squares', () => {
    expect(squareName({ file: 'e', rank: 4 })).toBe('e4');
  });
});
