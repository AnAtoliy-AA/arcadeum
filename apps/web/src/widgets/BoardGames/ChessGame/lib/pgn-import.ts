import { ChessEngine } from '@arcadeum/games-core/games/chess/chess.engine';
import { getLegalMoves } from '@arcadeum/games-core/games/chess/chess.move-generator';
import { toFen } from '@arcadeum/games-core/games/chess/chess-fen';
import type {
  ChessMove,
  ChessState,
} from '@arcadeum/games-core/games/chess/chess.types';
import type { File, Rank } from '../types';
import { INITIAL_FEN, parseFullFen } from './fen-state';

export interface PgnMove {
  fromFile: File;
  fromRank: Rank;
  toFile: File;
  toRank: Rank;
  promotion?: 'queen' | 'rook' | 'bishop' | 'knight';
}

export interface PgnHeaders {
  Event?: string;
  Site?: string;
  Date?: string;
  Round?: string;
  White?: string;
  Black?: string;
  Result?: string;
  Variant?: string;
  FEN?: string;
}

export interface PgnGame {
  headers: PgnHeaders;
  moves: PgnMove[];
  /** Position the game started from (the FEN header, or the standard start). */
  startFen: string;
  /** Position after the last move. */
  finalFen: string;
  variant: 'standard' | 'chess960';
}

export type PgnFailure =
  | { ok: false; error: 'empty' | 'invalid' | 'noMoves' }
  | {
      ok: false;
      error: 'illegal';
      /** The move text that could not be played. */
      token: string;
      /** Full-move number the problem is in (1-based). */
      moveNumber: number;
    };

export type PgnParseResult = { ok: true; game: PgnGame } | PgnFailure;

/** Real games are a few KB; this only stops pathological pastes. */
const MAX_PGN_LENGTH = 200_000;
const MAX_PLIES = 1000;
const RESULT_TOKENS = new Set(['1-0', '0-1', '1/2-1/2', '*']);
const HEADER_LINE = /^\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]\s*$/;

/** Splits a PGN into the first game's headers and its cleaned move tokens. */
function tokenize(pgn: string): { headers: PgnHeaders; tokens: string[] } {
  const headers: Record<string, string> = {};
  const body: string[] = [];
  let inMoves = false;
  for (const raw of pgn.replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (line.startsWith('%')) continue; // PGN escape line
    const header = HEADER_LINE.exec(line);
    if (header) {
      // A header after movetext starts the next game: ignore the rest.
      if (inMoves) break;
      headers[header[1]] = header[2].replace(/\\(["\\])/g, '$1');
      continue;
    }
    if (line) inMoves = true;
    body.push(line);
  }

  // Strip {comments}, ;line comments and (nested variations) in one pass.
  let text = '';
  let braceDepth = 0;
  let parenDepth = 0;
  for (const line of body) {
    let lineText = '';
    for (const ch of line) {
      if (braceDepth > 0) {
        if (ch === '}') braceDepth--;
        continue;
      }
      if (ch === '{') {
        braceDepth++;
        continue;
      }
      if (ch === ';' && parenDepth === 0) break;
      if (ch === '(') {
        parenDepth++;
        continue;
      }
      if (ch === ')') {
        parenDepth = Math.max(0, parenDepth - 1);
        continue;
      }
      if (parenDepth === 0) lineText += ch;
    }
    text += `${lineText} `;
  }

  const tokens: string[] = [];
  for (const piece of text.split(/\s+/)) {
    if (!piece || /^\$\d+$/.test(piece)) continue; // NAG
    const token = piece.replace(/^\d+\.+/, ''); // "12.Nf3" or "12..."
    if (!token) continue;
    if (RESULT_TOKENS.has(token)) break;
    tokens.push(token);
  }
  return { headers, tokens };
}

const PIECE_LETTER: Record<string, string> = {
  king: 'K',
  queen: 'Q',
  rook: 'R',
  bishop: 'B',
  knight: 'N',
  pawn: '',
};
const PROMOTION_BY_LETTER: Record<string, PgnMove['promotion']> = {
  Q: 'queen',
  R: 'rook',
  B: 'bishop',
  N: 'knight',
};

/** Canonical SAN for comparison: no check marks, "e8Q" style promotions. */
function normalizeSan(san: string): string {
  return san
    .replace(/[+#!?]+$/g, '')
    .replace(/\s*e\.p\.$/i, '')
    .replace(/^0-0-0$/, 'O-O-O')
    .replace(/^0-0$/, 'O-O')
    .replace('=', '')
    .replace(
      /([a-h][18])([qrbn])$/i,
      (_m, sq: string, p: string) => sq + p.toUpperCase(),
    );
}

/**
 * Finds the legal move a SAN token refers to. Exact SAN first, then a looser
 * structural match so over-disambiguated ("Ngf3") or lax ("e8Q") input still
 * works, but only when it identifies exactly one move.
 */
function matchSan(token: string, legal: ChessMove[]): ChessMove | null {
  const wanted = normalizeSan(token);
  const exact = legal.filter((m) => normalizeSan(m.notation) === wanted);
  if (exact.length === 1) return exact[0];

  const m = /^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])([QRBN])?$/.exec(wanted);
  if (!m) return null;
  const [, letter = '', fromFile, fromRank, to, promo] = m;
  const candidates = legal.filter(
    (mv) =>
      PIECE_LETTER[mv.piece.type] === letter &&
      `${mv.to.file}${mv.to.rank}` === to &&
      (!fromFile || mv.from.file === fromFile) &&
      (!fromRank || mv.from.rank === Number(fromRank)) &&
      (promo ? mv.promotion === PROMOTION_BY_LETTER[promo] : !mv.promotion),
  );
  return candidates.length === 1 ? candidates[0] : null;
}

/** Plays a PGN through the real engine and reports exactly what went wrong. */
export function parsePgnDetailed(pgn: string): PgnParseResult {
  if (!pgn.trim()) return { ok: false, error: 'empty' };
  if (pgn.length > MAX_PGN_LENGTH) return { ok: false, error: 'invalid' };

  const { headers, tokens } = tokenize(pgn);
  if (tokens.length === 0) return { ok: false, error: 'noMoves' };
  if (tokens.length > MAX_PLIES) return { ok: false, error: 'invalid' };

  const startFen = headers.FEN ?? INITIAL_FEN;
  let state: ChessState | null = parseFullFen(startFen);
  if (!state) return { ok: false, error: 'invalid' };

  const engine = new ChessEngine();
  const moves: PgnMove[] = [];

  for (let ply = 0; ply < tokens.length; ply++) {
    const token = tokens[ply];
    const color = state.currentTurnColor;
    const move = matchSan(token, getLegalMoves(state, color));
    if (!move) {
      return {
        ok: false,
        error: 'illegal',
        token,
        moveNumber: Math.floor(ply / 2) + 1,
      };
    }
    const payload: PgnMove = {
      fromFile: move.from.file,
      fromRank: move.from.rank,
      toFile: move.to.file,
      toRank: move.to.rank,
      promotion:
        (move.promotion as PgnMove['promotion'] | null | undefined) ??
        undefined,
    };
    const res = engine.executeAction(
      state,
      'move',
      {
        userId: color,
        roomId: 'pgn-import',
        sessionId: 'pgn-import',
        timestamp: new Date(),
      },
      payload,
    );
    if (!res.success || !res.state) {
      return {
        ok: false,
        error: 'illegal',
        token,
        moveNumber: Math.floor(ply / 2) + 1,
      };
    }
    state = res.state;
    moves.push(payload);
  }

  return {
    ok: true,
    game: {
      headers: headers as PgnHeaders,
      moves,
      startFen,
      finalFen: toFen(state),
      variant: headers.Variant?.toLowerCase().includes('chess960')
        ? 'chess960'
        : 'standard',
    },
  };
}

/** Convenience wrapper: the game, or null when it cannot be imported. */
export function parsePgn(pgn: string): PgnGame | null {
  const result = parsePgnDetailed(pgn);
  return result.ok ? result.game : null;
}

export function getPgnResultTag(result?: string): string {
  if (result === '1-0' || result === '0-1' || result === '1/2-1/2')
    return result;
  return '*';
}
