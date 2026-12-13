/** Defensive readers: replay data may come from older state shapes. */

export type Rec = Record<string, unknown>;

export function isRec(v: unknown): v is Rec {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function rec(v: unknown): Rec {
  return isRec(v) ? v : {};
}

export function arr(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

export function str(v: unknown): string | null {
  return typeof v === 'string' ? v : null;
}

export function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

export function strArr(v: unknown): string[] {
  return arr(v).filter((x): x is string => typeof x === 'string');
}

/** Rows of a 2D array; throws when the value is not a non-empty grid. */
export function grid(v: unknown): unknown[][] {
  const rows = arr(v);
  if (rows.length === 0 || !rows.every(Array.isArray)) {
    throw new Error('not a grid');
  }
  return rows as unknown[][];
}

export function cell(v: unknown): { row: number; col: number } | null {
  const r = rec(v);
  const row = num(r.row);
  const col = num(r.col);
  return row === null || col === null ? null : { row, col };
}

/** playerId of every entry in `players`. */
export function playerIds(state: Rec): string[] {
  const order = strArr(state.playerOrder);
  if (order.length > 0) return order;
  return arr(state.players)
    .map((p) => str(rec(p).playerId))
    .filter((id): id is string => id !== null);
}

export function findPlayer(state: Rec, playerId: string): Rec {
  return rec(arr(state.players).find((p) => rec(p).playerId === playerId));
}

const SUIT_SYMBOLS: Record<string, string> = {
  spades: 'S',
  hearts: 'H',
  diamonds: 'D',
  clubs: 'C',
};

/** Card value as a short public label ('QS', 'R7', 'neutralizer'). */
export function cardLabel(v: unknown): string | null {
  if (typeof v === 'string') return v;
  const c = rec(v);
  const rank = c.rank ?? c.value;
  const suit = str(c.suit);
  if (rank !== undefined && suit) {
    return `${String(rank)}${SUIT_SYMBOLS[suit] ?? suit}`;
  }
  const color = str(c.color);
  const kind = str(c.kind);
  if (color && kind) {
    return `${color}:${kind === 'NUMBER' ? String(c.value ?? '') : kind}`;
  }
  return null;
}
