import type { ChessPuzzle } from './puzzle-api';

/**
 * Compact row of the bundled puzzle bank:
 * [id, fen, "uci uci ...", rating, "theme theme ..."].
 * Source: Lichess puzzle database (CC0). See data/README.md.
 */
export type PuzzleBankRow = [
  id: string,
  fen: string,
  moves: string,
  rating: number,
  themes: string,
];

let bankPromise: Promise<ChessPuzzle[]> | null = null;

export function expandPuzzleBank(rows: PuzzleBankRow[]): ChessPuzzle[] {
  return rows.map(([id, fen, moves, rating, themes]) => ({
    puzzleId: `lichess-${id}`,
    fen,
    moves: moves.split(' '),
    rating,
    themes: themes ? themes.split(' ') : [],
    openingTags: [],
  }));
}

/** Lazily loads the bundled bank (a separate chunk, never fetched from an API). */
export function loadPuzzleBank(): Promise<ChessPuzzle[]> {
  bankPromise ??= import('../data/lichess-puzzle-bank.json').then((m) =>
    expandPuzzleBank(m.default as PuzzleBankRow[]),
  );
  return bankPromise;
}

/** Same puzzle for everyone on a given UTC day; cycles through the whole bank. */
export function pickDailyFromBank(
  bank: ChessPuzzle[],
  date: Date,
): ChessPuzzle | null {
  if (bank.length === 0) return null;
  const dayNumber = Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) /
      86_400_000,
  );
  // Daily puzzles skew easy-to-medium so the habit stays friendly.
  const pool = bank.filter((p) => p.rating >= 800 && p.rating <= 1800);
  const source = pool.length > 0 ? pool : bank;
  return source[dayNumber % source.length] ?? null;
}

export function pickFromBank(
  bank: ChessPuzzle[],
  rating?: number,
  theme?: string,
  rand: () => number = Math.random,
): ChessPuzzle | null {
  let pool = bank;
  if (theme && theme !== 'all') {
    const byTheme = pool.filter((p) => p.themes.includes(theme));
    if (byTheme.length > 0) pool = byTheme;
  }
  if (rating) {
    for (const spread of [150, 300, 600]) {
      const near = pool.filter((p) => Math.abs(p.rating - rating) <= spread);
      if (near.length >= 3) {
        pool = near;
        break;
      }
    }
  }
  if (pool.length === 0) return null;
  return pool[Math.floor(rand() * pool.length)] ?? null;
}
