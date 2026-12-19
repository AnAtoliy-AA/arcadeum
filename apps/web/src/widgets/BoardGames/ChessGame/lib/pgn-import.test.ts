import { describe, it, expect } from 'vitest';
import { parsePgn, parsePgnDetailed } from './pgn-import';

const OPERA = `[Event "Paris"]
[Site "Paris FRA"]
[Date "1858.??.??"]
[White "Paul Morphy"]
[Black "Duke of Brunswick and Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7
8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7
14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`;

const placement = (fen: string) => fen.split(' ')[0];

function ok(pgn: string) {
  const r = parsePgnDetailed(pgn);
  if (!r.ok) throw new Error(`expected a game, got ${JSON.stringify(r)}`);
  return r.game;
}

describe('parsePgn: real games', () => {
  it('plays the Opera Game to checkmate (castling, captures, checks)', () => {
    const game = ok(OPERA);
    expect(game.moves).toHaveLength(33);
    expect(game.headers.White).toBe('Paul Morphy');
    expect(game.variant).toBe('standard');
    expect(placement(game.finalFen)).toBe(
      '1n1Rkb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2K5',
    );
  });

  it('moves the rook when castling', () => {
    const game = ok('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6 *');
    // White king g1 and rook f1 after castling short.
    expect(placement(game.finalFen).split('/')[7]).toBe('RNBQ1RK1');
  });

  it('accepts 0-0 style castling', () => {
    const game = ok('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. 0-0 *');
    expect(game.moves).toHaveLength(7);
  });

  it('removes the captured pawn on en passant', () => {
    const game = ok('1. e4 a6 2. e5 d5 3. exd6 *');
    expect(placement(game.finalFen)).toBe(
      'rnbqkbnr/1pp1pppp/p2P4/8/8/8/PPPP1PPP/RNBQKBNR',
    );
  });
});

describe('parsePgn: promotion and disambiguation', () => {
  const promoFen = '[FEN "8/P6k/8/8/8/8/8/K7 w - - 0 1"]';

  it('reads a promotion', () => {
    const game = ok(`${promoFen}\n\n1. a8=Q+ Kg7 *`);
    expect(game.moves[0]).toMatchObject({
      fromFile: 'a',
      toFile: 'a',
      toRank: 8,
      promotion: 'queen',
    });
    expect(placement(game.finalFen).startsWith('Q7')).toBe(true);
  });

  it('reads under-promotion and the lax "a8N" spelling', () => {
    expect(ok(`${promoFen}\n\n1. a8=N *`).moves[0].promotion).toBe('knight');
    expect(ok(`${promoFen}\n\n1. a8N *`).moves[0].promotion).toBe('knight');
  });

  const twoKnights = '[FEN "4k3/8/8/8/8/2N3N1/8/4K3 w - - 0 1"]';

  it('uses a disambiguator to choose between two knights', () => {
    expect(ok(`${twoKnights}\n\n1. Nce4 *`).moves[0].fromFile).toBe('c');
    expect(ok(`${twoKnights}\n\n1. Nge4 *`).moves[0].fromFile).toBe('g');
  });

  it('refuses an ambiguous move instead of guessing', () => {
    const r = parsePgnDetailed(`${twoKnights}\n\n1. Ne4 *`);
    expect(r).toMatchObject({ ok: false, error: 'illegal', token: 'Ne4' });
  });

  it('accepts a needlessly disambiguated move', () => {
    expect(ok('1. Ng1f3 *').moves[0]).toMatchObject({
      fromFile: 'g',
      toFile: 'f',
    });
  });
});

describe('parsePgn: noisy input', () => {
  it('ignores comments, variations, NAGs and glyphs', () => {
    const game = ok(
      `1. e4 {best by test} e5 $1 2. Nf3 (2. f4 exf4 (2... d5)) 2... Nc6! 3. Bb5?! a6 ; trailing comment
4. Ba4 *`,
    );
    // e4 e5 Nf3 Nc6 Bb5 a6 Ba4: seven half-moves.
    expect(game.moves).toHaveLength(7);
  });

  it('accepts move numbers glued to the move', () => {
    expect(ok('1.e4 e5 2.Nf3 *').moves).toHaveLength(3);
  });

  it('ignores % escape lines and blank lines', () => {
    expect(ok('%ignored\n\n1. d4 d5 *').moves).toHaveLength(2);
  });

  it('stops at the result and ignores a second game', () => {
    const two = `[Event "a"]\n\n1. e4 e5 1/2-1/2\n\n[Event "b"]\n[White "Other"]\n\n1. d4 d5 *`;
    const game = ok(two);
    expect(game.moves).toHaveLength(2);
    expect(game.headers.Event).toBe('a');
    expect(game.headers.White).toBeUndefined();
  });

  it('handles Windows line endings and escaped quotes in headers', () => {
    const game = ok('[White "A \\"B\\" C"]\r\n\r\n1. e4 e5 *');
    expect(game.headers.White).toBe('A "B" C');
    expect(game.moves).toHaveLength(2);
  });

  it('flags a Chess960 variant header', () => {
    expect(ok('[Variant "Chess960"]\n\n1. e4 e5 *').variant).toBe('chess960');
  });
});

describe('parsePgn: failures', () => {
  it('reports an empty paste', () => {
    expect(parsePgnDetailed('   \n ')).toEqual({ ok: false, error: 'empty' });
  });

  it('reports headers with no moves', () => {
    expect(parsePgnDetailed('[Event "x"]\n\n*')).toEqual({
      ok: false,
      error: 'noMoves',
    });
  });

  it('names the move that cannot be played, with its move number', () => {
    expect(parsePgnDetailed('1. e4 e5 2. Ke5 *')).toEqual({
      ok: false,
      error: 'illegal',
      token: 'Ke5',
      moveNumber: 2,
    });
    expect(parsePgnDetailed('1. e5 *')).toMatchObject({
      error: 'illegal',
      token: 'e5',
      moveNumber: 1,
    });
  });

  it('rejects text that is not a game', () => {
    expect(parsePgnDetailed('hello world')).toMatchObject({
      ok: false,
      error: 'illegal',
      token: 'hello',
    });
  });

  it('rejects an unusable FEN header', () => {
    expect(parsePgnDetailed('[FEN "garbage"]\n\n1. e4 *')).toEqual({
      ok: false,
      error: 'invalid',
    });
  });

  it('rejects absurdly large input', () => {
    expect(parsePgnDetailed('1. e4 '.repeat(50_000))).toEqual({
      ok: false,
      error: 'invalid',
    });
  });

  it('parsePgn returns null for anything that cannot be imported', () => {
    expect(parsePgn('1. e5 *')).toBeNull();
    expect(parsePgn('1. e4 e5 *')).not.toBeNull();
  });
});
