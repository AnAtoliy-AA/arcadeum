import { projectReplaySnapshot } from '@arcadeum/games-core/replay/index';
import type { ReplayDetail } from '../types';
import type { TimelineStep } from '../timeline.types';
import { isRecord, legacyMoves, parsePairs } from './legacyShared';

/**
 * Legacy Tic-Tac-Toe: `initialState` holds the final board (cells = owner
 * ids) and each action logs `Mark placed at (row, col)` in coordinates
 * centered on `origin`. Replaying the placements over an empty board of the
 * final size rebuilds every position exactly.
 */
export function reconstructTicTacToe(
  replay: ReplayDetail,
): TimelineStep[] | null {
  const final = replay.initialState;
  const board = final.board;
  const origin = final.origin;
  if (!Array.isArray(board) || !isRecord(origin)) return null;
  const originRow = Number(origin.row);
  const originCol = Number(origin.col);
  if (!Number.isFinite(originRow) || !Number.isFinite(originCol)) return null;

  const rows = board.length;
  const cols = Array.isArray(board[0]) ? board[0].length : 0;
  const finalBoard = board as unknown[][];
  const current: (string | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null),
  );

  const project = (winLine: unknown): TimelineStep['snapshot'] =>
    projectReplaySnapshot(replay.gameId, {
      ...final,
      board: current.map((r) => [...r]),
      winLine,
    });

  const steps: TimelineStep[] = [
    { snapshot: project(null), action: null, actorId: null },
  ];
  const moves = legacyMoves(replay.actions);
  for (const [i, move] of moves.entries()) {
    const pair = parsePairs(move.message)[0];
    if (!pair) return null;
    const row = pair[0] + originRow;
    const col = pair[1] + originCol;
    const owner = finalBoard[row]?.[col];
    if (typeof owner !== 'string' || !owner) return null;
    current[row][col] = owner;
    const isLast = i === moves.length - 1;
    steps.push({
      snapshot: project(isLast ? (final.winLine ?? null) : null),
      action: 'place_mark',
      actorId: move.actorId,
    });
  }
  return steps;
}
