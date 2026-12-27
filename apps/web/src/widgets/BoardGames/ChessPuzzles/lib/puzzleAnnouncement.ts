import type { PuzzlePhase } from '../hooks/usePuzzleState';

export type PuzzleAnnouncementKey =
  | 'newPuzzle'
  | 'correct'
  | 'opponentMoved'
  | 'wrong'
  | 'solved'
  | 'solution'
  | 'hint'
  | 'retry';

interface Square {
  file: string;
  rank: number;
}

export interface PuzzleView {
  puzzleId: string | null;
  phase: PuzzlePhase;
  lastMove: { from: Square; to: Square } | null;
  hintMove: { from: Square; to: Square } | null;
}

export interface PuzzleAnnouncement {
  key: PuzzleAnnouncementKey;
  vars: Record<string, string>;
}

export function squareName(square: Square): string {
  return `${square.file}${square.rank}`;
}

/**
 * Describes a change of the puzzle for the screen-reader live region
 * ("Correct move", "Puzzle solved", "Opponent moved e7 to e5. Your turn").
 * Derived from the puzzle state, so the solving logic stays untouched.
 * Returns null on first render and for changes with nothing to say.
 */
export function describePuzzleChange(
  prev: PuzzleView | null,
  next: PuzzleView,
): PuzzleAnnouncement | null {
  if (!prev) return null;
  if (prev.puzzleId !== next.puzzleId) {
    return next.phase === 'player' && next.puzzleId !== null
      ? { key: 'newPuzzle', vars: {} }
      : null;
  }
  if (prev.phase !== next.phase) {
    switch (next.phase) {
      case 'opponent':
        return prev.phase === 'player' ? { key: 'correct', vars: {} } : null;
      case 'solved':
        return { key: 'solved', vars: {} };
      case 'failed':
        return { key: 'wrong', vars: {} };
      case 'solution':
        return { key: 'solution', vars: {} };
      case 'player':
        if (prev.phase === 'opponent' && next.lastMove) {
          return {
            key: 'opponentMoved',
            vars: {
              from: squareName(next.lastMove.from),
              to: squareName(next.lastMove.to),
            },
          };
        }
        return prev.phase === 'waiting' ? null : { key: 'retry', vars: {} };
      default:
        return null;
    }
  }
  if (
    next.phase === 'player' &&
    next.hintMove &&
    next.hintMove !== prev.hintMove
  ) {
    return { key: 'hint', vars: { square: squareName(next.hintMove.from) } };
  }
  return null;
}
