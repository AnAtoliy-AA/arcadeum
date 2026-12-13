import type { GoSnapshot } from '@arcadeum/games-core/replay/index';
import type { ReplayDetail } from '../types';
import type { TimelineStep } from '../timeline.types';
import { legacyMoves, parsePairs } from './legacyShared';

type Stone = 'b' | 'w' | '.';

function neighbors(
  size: number,
  r: number,
  c: number,
): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  if (r > 0) out.push([r - 1, c]);
  if (r < size - 1) out.push([r + 1, c]);
  if (c > 0) out.push([r, c - 1]);
  if (c < size - 1) out.push([r, c + 1]);
  return out;
}

/** Stones of the group at (r, c) when it has no liberty, else []. */
function deadGroup(
  board: Stone[][],
  r: number,
  c: number,
): Array<[number, number]> {
  const color = board[r][c];
  const seen = new Set<string>([`${r}:${c}`]);
  const stack: Array<[number, number]> = [[r, c]];
  const group: Array<[number, number]> = [];
  while (stack.length > 0) {
    const [cr, cc] = stack.pop() as [number, number];
    group.push([cr, cc]);
    for (const [nr, nc] of neighbors(board.length, cr, cc)) {
      const v = board[nr][nc];
      if (v === '.') return [];
      const key = `${nr}:${nc}`;
      if (v === color && !seen.has(key)) {
        seen.add(key);
        stack.push([nr, nc]);
      }
    }
  }
  return group;
}

/**
 * Legacy Go: actions log `Black played D4 Move at (row, col).` or
 * `White passed.`; stones and captures are rebuilt with the capture rule.
 */
export function reconstructGo(replay: ReplayDetail): TimelineStep[] | null {
  const size = Number(replay.initialState.boardSize);
  if (!Number.isInteger(size) || size < 5 || size > 25) return null;
  const board: Stone[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, (): Stone => '.'),
  );
  const captures = { black: 0, white: 0 };
  const snap = (lastMove: GoSnapshot['lastMove']): GoSnapshot => ({
    kind: 'go',
    rows: board.map((r) => r.join('')),
    lastMove,
    captures: { ...captures },
  });

  const steps: TimelineStep[] = [
    { snapshot: snap(null), action: null, actorId: null },
  ];
  for (const move of legacyMoves(replay.actions)) {
    const color: Stone | null = move.message.startsWith('Black')
      ? 'b'
      : move.message.startsWith('White')
        ? 'w'
        : null;
    if (!color) return null;
    if (/passed/.test(move.message)) {
      steps.push({
        snapshot: snap(null),
        action: 'pass_turn',
        actorId: move.actorId,
      });
      continue;
    }
    const pair = parsePairs(move.message).at(-1);
    if (!pair) return null;
    const [r, c] = pair;
    if (board[r]?.[c] !== '.') return null;
    board[r][c] = color;
    for (const [nr, nc] of neighbors(size, r, c)) {
      if (board[nr][nc] === '.' || board[nr][nc] === color) continue;
      const dead = deadGroup(board, nr, nc);
      for (const [dr, dc] of dead) board[dr][dc] = '.';
      if (color === 'b') captures.black += dead.length;
      else captures.white += dead.length;
    }
    steps.push({
      snapshot: snap({ row: r, col: c }),
      action: 'place_stone',
      actorId: move.actorId,
    });
  }
  return steps;
}
