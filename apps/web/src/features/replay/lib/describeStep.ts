import type { replayViewerEn } from '@/shared/i18n/messages/games/shared/replay-viewer-en';
import type { TimelineStep } from './timeline.types';
import type { ReplaySnapshot } from './types';
import { goLabel, gridLabel, squareLabel } from './cellLabels';

export type ReplayActionKey = keyof typeof replayViewerEn.actions;

export type StepDescription =
  | { kind: 'text'; text: string }
  | {
      kind: 'key';
      key: ReplayActionKey;
      params?: Record<string, string | number>;
    };

const key = (
  k: ReplayActionKey,
  params?: Record<string, string | number>,
): StepDescription => ({ kind: 'key', key: k, params });

function sameKind<K extends ReplaySnapshot['kind']>(
  kind: K,
  prev: ReplaySnapshot | null,
  cur: ReplaySnapshot | null,
):
  | [Extract<ReplaySnapshot, { kind: K }>, Extract<ReplaySnapshot, { kind: K }>]
  | null {
  if (!prev || !cur || prev.kind !== kind || cur.kind !== kind) return null;
  return [
    prev as Extract<ReplaySnapshot, { kind: K }>,
    cur as Extract<ReplaySnapshot, { kind: K }>,
  ];
}

type Board = (string | null)[][];

/** Offset (dr, dc) that aligns every mark of `a` with the same mark in `b`. */
function alignment(a: Board, b: Board): [number, number] | null {
  const dr = b.length - a.length;
  const dc = (b[0]?.length ?? 0) - (a[0]?.length ?? 0);
  const options: Array<[number, number]> = [
    [0, 0],
    [dr, dc],
    [dr, 0],
    [0, dc],
  ];
  return (
    options.find(([or, oc]) =>
      a.every((row, r) =>
        row.every((v, c) => v === null || b[r + or]?.[c + oc] === v),
      ),
    ) ?? null
  );
}

function describeTicTacToe(
  prev: ReplaySnapshot | null,
  cur: ReplaySnapshot | null,
): StepDescription | null {
  const pair = sameKind('tic_tac_toe', prev, cur);
  if (!pair) return null;
  const [a, b] = pair;
  const offset = alignment(a.board, b.board);
  if (!offset) return null;
  const [or, oc] = offset;
  for (const [r, row] of b.board.entries()) {
    for (const [c, symbol] of row.entries()) {
      if (symbol && (a.board[r - or]?.[c - oc] ?? null) === null) {
        return key('mark', { symbol, cell: gridLabel(r, c) });
      }
    }
  }
  return null;
}

function describeCheckers(
  prev: ReplaySnapshot | null,
  cur: ReplaySnapshot | null,
): StepDescription | null {
  const pair = sameKind('checkers', prev, cur);
  if (!pair) return null;
  const [a, b] = pair;
  const size = b.rows.length;
  let to: { r: number; c: number; owner: string } | null = null;
  const emptied: Array<{ r: number; c: number; owner: string }> = [];
  for (const [r, row] of b.rows.entries()) {
    for (let c = 0; c < row.length; c++) {
      const was = a.rows[r]?.[c] ?? '.';
      const now = row[c];
      if (was === '.' && now !== '.') to = { r, c, owner: now.toLowerCase() };
      if (was !== '.' && now === '.') {
        emptied.push({ r, c, owner: was.toLowerCase() });
      }
    }
  }
  const from = emptied.find((e) => e.owner === to?.owner);
  if (!to || !from) return null;
  return key('piece', {
    from: squareLabel(from.r, from.c, size),
    to: squareLabel(to.r, to.c, size),
  });
}

function describeShot(cur: ReplaySnapshot | null) {
  if (!cur || cur.kind !== 'sea_battle' || !cur.lastShot) return null;
  const { targetId, row, col } = cur.lastShot;
  const cell = gridLabel(row, col);
  const value = cur.boards.find((b) => b.playerId === targetId)?.rows[row]?.[
    col
  ];
  if (value === '4') return key('shotSunk', { cell });
  if (value === '2') return key('shotHit', { cell });
  if (value === '3') return key('shotMiss', { cell });
  return key('shot', { cell });
}

const ACTION_KEYS: Array<[RegExp, ReplayActionKey]> = [
  [/^(forfeit|resign)/, 'forfeit'],
  [/^(pass|pass_turn)$/, 'pass'],
  [/^(draw|draw_card|draw_bottom|steal_draw)$/, 'draw'],
  [/^(play_card|play_cancel|play_cat_combo|give_favor_card)$/, 'play'],
  [/^bid$/, 'bid'],
  [/^fold$/, 'fold'],
  [/^call$/, 'call'],
  [/^check$/, 'check'],
  [/^raise$/, 'raise'],
  [/^(autoPlace|placeShip|moveShip|resetPlacement)$/, 'placeShips'],
  [/^confirmPlacement$/, 'ready'],
  [
    /_(boost|ward|shield|precision|leap|snare|warp|reroll|slingshot)$|^(catnap|pounce)$/,
    'ability',
  ],
];

/** Short, localizable description of what a step did. */
export function describeStep(
  prev: TimelineStep | null,
  step: TimelineStep,
): StepDescription | null {
  if (!step.action) return null;
  if (step.notation) return { kind: 'text', text: step.notation };
  const action = step.action;
  const prevSnap = prev?.snapshot ?? null;
  const cur = step.snapshot;

  if (action === 'place_mark') {
    return describeTicTacToe(prevSnap, cur) ?? key('move');
  }
  if (action === 'place_stone' && cur?.kind === 'go' && cur.lastMove) {
    const size = cur.rows.length;
    return key('stone', {
      cell: goLabel(cur.lastMove.row, cur.lastMove.col, size),
    });
  }
  if (action === 'move_piece')
    return describeCheckers(prevSnap, cur) ?? key('move');
  if (cur?.kind === 'sea_battle' && /attack|torpedo|barrage/.test(action)) {
    return describeShot(cur) ?? key('move');
  }
  if (action.includes('roll')) {
    return step.dice && step.dice.length > 0
      ? key('rolled', { dice: step.dice.join(' + ') })
      : key('rolledPlain');
  }
  for (const [pattern, k] of ACTION_KEYS) {
    if (pattern.test(action)) return key(k);
  }
  return key('move');
}
