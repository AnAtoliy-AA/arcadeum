/**
 * Builds the curated offline chess puzzle bank from the Lichess puzzle
 * database (CC0, https://database.lichess.org/#puzzles).
 *
 * Usage (from repo root):
 *   curl -sL https://database.lichess.org/lichess_db_puzzle.csv.zst | zstd -dc | head -n 400000 > sample.csv
 *   pnpm --filter be exec ts-node --transpile-only \
 *     --compiler-options '{"module":"commonjs","esModuleInterop":true}' \
 *     ../../scripts/build-lichess-puzzle-bank.ts sample.csv
 *
 * Lichess lines start with the OPPONENT's move; the bank stores the position
 * after it, so `moves[0]` is the player's first move (the app's convention).
 * Every line is replayed through the game engine to prove it is legal.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ChessEngine } from '../apps/be/src/games/engines/chess/chess.engine';
import type {
  ChessState,
  MovePayload,
} from '../apps/be/src/games/engines/chess/chess.types';
import { restoreFromFen } from '../packages/games-core/src/games/chess/chess-engine-rules';
import { toFen } from '../packages/games-core/src/games/chess/chess-fen';

const OUT = join(
  __dirname,
  '../apps/web/src/features/chess/data/lichess-puzzle-bank.json',
);
const THEMES = [
  'mateIn1',
  'mateIn2',
  'mateIn3',
  'fork',
  'pin',
  'backRankMate',
  'skewer',
  'deflection',
  'smotheredMate',
  'sacrifice',
  'endgame',
] as const;
const PER_THEME_PER_BUCKET = 14;
const BUCKETS: Array<[number, number]> = [
  [600, 1000],
  [1000, 1400],
  [1400, 1800],
  [1800, 2200],
  [2200, 2800],
];

const engine = new ChessEngine();
type Ctx = Parameters<ChessEngine['executeAction']>[2];
const ctx = (state: ChessState): Ctx => ({
  userId: state.currentTurnColor === 'white' ? 'w' : 'b',
  roomId: 'bank',
  sessionId: 'bank',
  timestamp: new Date(),
});
const PROMO: Record<string, MovePayload['promotion']> = {
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
};

function start(fen: string): ChessState {
  const s = engine.initializeState(['w', 'b']);
  restoreFromFen(s, fen);
  s.positionHistory = [toFen(s)];
  return s;
}
function play(state: ChessState, uci: string): ChessState | null {
  const payload: MovePayload = {
    fromFile: uci[0] as MovePayload['fromFile'],
    fromRank: Number(uci[1]) as MovePayload['fromRank'],
    toFile: uci[2] as MovePayload['toFile'],
    toRank: Number(uci[3]) as MovePayload['toRank'],
    promotion: uci[4] ? PROMO[uci[4]] : undefined,
  };
  const r = engine.executeAction(state, 'move', ctx(state), payload);
  return r.success && r.state ? r.state : null;
}

interface Row {
  id: string;
  fen: string;
  moves: string[];
  rating: number;
  themes: string[];
  pop: number;
  plays: number;
}

const rows: Row[] = readFileSync(process.argv[2]!, 'utf8')
  .split('\n')
  .slice(1)
  .filter(Boolean)
  .map((l) => l.split(','))
  .map((c) => ({
    id: c[0]!,
    fen: c[1]!,
    moves: c[2]!.split(' '),
    rating: Number(c[3]),
    themes: c[7]!.split(' '),
    pop: Number(c[5]),
    plays: Number(c[6]),
  }))
  .filter((r) => r.pop >= 90 && r.plays >= 2000 && r.moves.length <= 8);

const picked = new Map<string, Row & { theme: string }>();
for (const theme of THEMES) {
  for (const [lo, hi] of BUCKETS) {
    const pool = rows
      .filter(
        (r) => r.themes.includes(theme) && r.rating >= lo && r.rating < hi,
      )
      .filter((r) => (theme === 'mateIn1' ? r.moves.length === 2 : true))
      .filter((r) => (theme === 'mateIn3' ? r.moves.length === 6 : true))
      .sort((a, b) => b.pop - a.pop || b.plays - a.plays);
    let n = 0;
    for (const r of pool) {
      if (n >= PER_THEME_PER_BUCKET) break;
      if (picked.has(r.id)) continue;
      picked.set(r.id, { ...r, theme });
      n++;
    }
  }
}

const bank: Array<[string, string, string, number, string]> = [];
for (const r of picked.values()) {
  let s: ChessState | null = start(r.fen);
  s = play(s, r.moves[0]!);
  if (!s) continue;
  const playerFen = toFen(s);
  const line = r.moves.slice(1);
  let t: ChessState | null = start(playerFen);
  for (const m of line) {
    t = t ? play(t, m) : null;
  }
  if (!t) continue;
  const themes = r.themes.filter((x) =>
    (THEMES as readonly string[]).includes(x),
  );
  bank.push([r.id, playerFen, line.join(' '), r.rating, themes.join(' ')]);
}
bank.sort((a, b) => a[3] - b[3]);
writeFileSync(OUT, JSON.stringify(bank));
console.log(`picked ${picked.size}, wrote ${bank.length} puzzles -> ${OUT}`);
