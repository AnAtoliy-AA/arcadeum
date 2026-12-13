import type { ChessSnapshot } from '@arcadeum/games-core/replay/index';
import type { ReplayDetail } from '../types';
import type { TimelineStep } from '../timeline.types';
import { legacyMoves, parsePairs } from './legacyShared';

const STANDARD_START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

/** FEN piece placement → 8 rows of 8 chars ('.' = empty). */
export function fenRows(fen: string): string[] | null {
  const placement = fen.trim().split(/\s+/)[0] ?? '';
  const ranks = placement.split('/');
  if (ranks.length !== 8) return null;
  const rows = ranks.map((rank) =>
    rank.replace(/\d/g, (d) => '.'.repeat(Number(d))),
  );
  return rows.every((r) => r.length === 8 && /^[.prnbqkPRNBQK]+$/.test(r))
    ? rows
    : null;
}

function startRows(replay: ReplayDetail): string[] | null {
  const history = replay.initialState.positionHistory;
  const first = Array.isArray(history) ? history[0] : undefined;
  if (typeof first === 'string') return fenRows(first);
  return replay.initialState.variant === undefined ||
    replay.initialState.variant === 'standard'
    ? fenRows(STANDARD_START)
    : null;
}

function castle(
  board: string[][],
  row: number,
  kingCol: number,
  short: boolean,
) {
  const king = board[row][kingCol];
  const rook = king === 'K' ? 'R' : 'r';
  const step = short ? 1 : -1;
  let rookCol = -1;
  for (let c = kingCol + step; c >= 0 && c < 8; c += step) {
    if (board[row][c] === rook) rookCol = c;
  }
  if (rookCol < 0) return false;
  board[row][kingCol] = '.';
  board[row][rookCol] = '.';
  board[row][short ? 6 : 2] = king;
  board[row][short ? 5 : 3] = rook;
  return true;
}

/**
 * Legacy chess: `initialState.positionHistory[0]` keeps the starting FEN and
 * each action logs `<SAN> Move from (r, c) to (r, c)`; the moves are applied
 * in order (castling, en passant and promotion included).
 */
export function reconstructChess(replay: ReplayDetail): TimelineStep[] | null {
  const rows = startRows(replay);
  if (!rows) return null;
  const board = rows.map((r) => r.split(''));
  const snap = (
    lastMove: ChessSnapshot['lastMove'],
    check: boolean,
  ): ChessSnapshot => ({
    kind: 'chess',
    rows: board.map((r) => r.join('')),
    check,
    lastMove,
  });

  const steps: TimelineStep[] = [
    { snapshot: snap(null, false), action: null, actorId: null },
  ];
  for (const move of legacyMoves(replay.actions)) {
    const notation = move.message.split(' Move ')[0]?.trim() ?? '';
    const pairs = parsePairs(move.message);
    if (pairs.length < 2 || !notation) return null;
    const [[fr, fc], [tr, tc]] = pairs;
    const piece = board[fr]?.[fc];
    if (!piece || piece === '.' || board[tr]?.[tc] === undefined) return null;
    const white = piece === piece.toUpperCase();

    if (notation.startsWith('O-O')) {
      if (!castle(board, fr, fc, !notation.startsWith('O-O-O'))) return null;
    } else {
      const isPawn = piece.toLowerCase() === 'p';
      if (isPawn && fc !== tc && board[tr][tc] === '.') {
        board[fr][tc] = '.';
      }
      const promo = /=([QRBN])/.exec(notation)?.[1];
      board[fr][fc] = '.';
      board[tr][tc] = promo ? (white ? promo : promo.toLowerCase()) : piece;
    }
    steps.push({
      snapshot: snap(
        { from: { row: fr, col: fc }, to: { row: tr, col: tc } },
        /[+#]$/.test(notation),
      ),
      action: 'move',
      actorId: move.actorId,
      notation,
    });
  }
  return steps;
}
