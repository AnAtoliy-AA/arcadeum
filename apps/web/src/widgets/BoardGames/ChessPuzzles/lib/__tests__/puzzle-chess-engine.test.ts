import { describe, expect, it } from 'vitest';
import {
  parseUciMove,
  applyUciMoveToBoard,
  getLegalDestinations,
  getPuzzleInitialBoard,
  getPuzzleTurnColor,
  isCheckmatingMove,
} from '../puzzle-chess-engine';

describe('puzzle-chess-engine', () => {
  it('parses standard UCI moves correctly', () => {
    const parsed = parseUciMove('e2e4');
    expect(parsed.from).toEqual({ file: 'e', rank: 2 });
    expect(parsed.to).toEqual({ file: 'e', rank: 4 });
    expect(parsed.promo).toBeUndefined();
  });

  it('parses promotion UCI moves correctly', () => {
    const parsed = parseUciMove('e7e8q');
    expect(parsed.from).toEqual({ file: 'e', rank: 7 });
    expect(parsed.to).toEqual({ file: 'e', rank: 8 });
    expect(parsed.promo).toBe('queen');
  });

  it('extracts initial board and turn color from FEN', () => {
    const fen =
      'r1bqkb1r/pppp1ppp/2n5/4p3/2B1n3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 5';
    const board = getPuzzleInitialBoard(fen);
    expect(board.length).toBe(8);
    expect(board[0].length).toBe(8);
    expect(getPuzzleTurnColor(fen)).toBe('white');

    const blackFen =
      'r1bqkb1r/pppp1ppp/2n5/4p3/2B1n3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 5';
    expect(getPuzzleTurnColor(blackFen)).toBe('black');
  });

  it('applies simple move and updates board state', () => {
    const fen = '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1';
    const initialBoard = getPuzzleInitialBoard(fen);

    const { nextBoard, isCapture, isCheck } = applyUciMoveToBoard(
      initialBoard,
      'e1e8',
    );

    expect(nextBoard[7][4]).toBeNull();
    expect(nextBoard[0][4]).toEqual({ type: 'rook', color: 'white' });
    expect(isCapture).toBe(false);
    expect(isCheck).toBe(true);
  });

  it('applies capture move and updates isCapture flag', () => {
    const fen =
      'r1bqkb1r/pppp1ppp/2n5/4p3/2B1n3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 5';
    const board = getPuzzleInitialBoard(fen);

    const { nextBoard, isCapture, isCheck } = applyUciMoveToBoard(
      board,
      'c4f7',
    );

    expect(isCapture).toBe(true);
    expect(isCheck).toBe(true);
    expect(nextBoard[1][5]).toEqual({ type: 'bishop', color: 'white' });
  });

  it('calculates legal destinations for a selected square', () => {
    const fen = '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1';
    const board = getPuzzleInitialBoard(fen);

    const destinations = getLegalDestinations(board, 'white', {
      file: 'e',
      rank: 1,
    });

    expect(destinations.length).toBeGreaterThan(0);
    expect(destinations).toContainEqual({ file: 'e', rank: 8 });
  });
});

describe('isCheckmatingMove', () => {
  // Black king h8 boxed in by its own pawns g7/h7; white rooks a1 and b1.
  // Both Ra8# and Rb8# mate, so either should solve a "mate in 1".
  const fen = '7k/6pp/8/8/8/8/8/RR4K1 w - - 0 1';
  const board = getPuzzleInitialBoard(fen);

  it('accepts the stored mating move', () => {
    expect(isCheckmatingMove(board, 'white', 'a1a8')).toBe(true);
  });

  it('accepts an alternative mating move', () => {
    expect(isCheckmatingMove(board, 'white', 'b1b8')).toBe(true);
  });

  it('rejects a quiet move that gives no check', () => {
    expect(isCheckmatingMove(board, 'white', 'a1a2')).toBe(false);
  });

  it('rejects an illegal move even if it would mate', () => {
    // A rook cannot jump from a1 to h8 diagonally.
    expect(isCheckmatingMove(board, 'white', 'a1h8')).toBe(false);
  });

  it('rejects a check the king can escape', () => {
    const open = getPuzzleInitialBoard('7k/8/8/8/8/8/8/R5K1 w - - 0 1');
    expect(isCheckmatingMove(open, 'white', 'a1a8')).toBe(false);
  });
});

describe('position context (castling and en passant)', () => {
  const dests = (
    fen: string,
    color: 'white' | 'black',
    file: string,
    rank: number,
  ) =>
    getLegalDestinations(getPuzzleInitialBoard(fen), color, {
      file: file as 'a',
      rank: rank as 1,
    }).map((d) => `${d.file}${d.rank}`);

  describe('castling', () => {
    it('offers castling only when the FEN grants the right', () => {
      expect(
        dests('4k3/8/8/8/8/8/8/4K2R w K - 0 1', 'white', 'e', 1),
      ).toContain('g1');
      // Same pieces, but the FEN says castling is gone.
      expect(
        dests('4k3/8/8/8/8/8/8/4K2R w - - 0 1', 'white', 'e', 1),
      ).not.toContain('g1');
    });

    it('distinguishes king side from queen side', () => {
      const fen = 'r3k3/8/8/8/8/8/8/R3K2R w Q - 0 1';
      const king = dests(fen, 'white', 'e', 1);
      expect(king).toContain('c1');
      expect(king).not.toContain('g1');
    });

    it('loses the right once the king has moved, even if it comes back', () => {
      let board = getPuzzleInitialBoard('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1');
      expect(
        getLegalDestinations(board, 'white', { file: 'e', rank: 1 }).map(
          (d) => `${d.file}${d.rank}`,
        ),
      ).toContain('g1');
      board = applyUciMoveToBoard(board, 'e1f1').nextBoard;
      board = applyUciMoveToBoard(board, 'f1e1').nextBoard;
      const after = getLegalDestinations(board, 'white', {
        file: 'e',
        rank: 1,
      }).map((d) => `${d.file}${d.rank}`);
      expect(after).not.toContain('g1');
      expect(after).not.toContain('c1');
    });

    it('loses only that side when a rook moves away', () => {
      let board = getPuzzleInitialBoard('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1');
      board = applyUciMoveToBoard(board, 'h1h2').nextBoard;
      board = applyUciMoveToBoard(board, 'h2h1').nextBoard;
      const after = getLegalDestinations(board, 'white', {
        file: 'e',
        rank: 1,
      }).map((d) => `${d.file}${d.rank}`);
      expect(after).not.toContain('g1');
      expect(after).toContain('c1');
    });

    it('loses the right when the rook is captured on its corner', () => {
      let board = getPuzzleInitialBoard('4k3/8/8/8/8/8/r7/R3K2R b KQ - 0 1');
      board = applyUciMoveToBoard(board, 'a2a1').nextBoard; // takes the a1 rook
      board = applyUciMoveToBoard(board, 'e8e7').nextBoard;
      const after = getLegalDestinations(board, 'white', {
        file: 'e',
        rank: 1,
      }).map((d) => `${d.file}${d.rank}`);
      expect(after).not.toContain('c1');
    });

    it('applying castling still moves the rook', () => {
      const board = getPuzzleInitialBoard('4k3/8/8/8/8/8/8/4K2R w K - 0 1');
      const { nextBoard } = applyUciMoveToBoard(board, 'e1g1');
      expect(nextBoard[7][6]).toMatchObject({ type: 'king' });
      expect(nextBoard[7][5]).toMatchObject({ type: 'rook' });
      expect(nextBoard[7][7]).toBeNull();
    });
  });

  describe('en passant', () => {
    it('offers the capture when the FEN has an en passant square', () => {
      const d = dests('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', 'white', 'e', 5);
      expect(d).toContain('d6');
      expect(d).toContain('e6');
    });

    it('does not offer it when the FEN has none', () => {
      expect(
        dests('4k3/8/8/3pP3/8/8/8/4K3 w - - 0 1', 'white', 'e', 5),
      ).not.toContain('d6');
    });

    it('creates the chance after the opponent double-pushes in the line', () => {
      // The usual puzzle flow: the stored first move is the opponent's push.
      let board = getPuzzleInitialBoard('4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1');
      board = applyUciMoveToBoard(board, 'd7d5').nextBoard;
      expect(
        getLegalDestinations(board, 'white', { file: 'e', rank: 5 }).map(
          (d) => `${d.file}${d.rank}`,
        ),
      ).toContain('d6');
    });

    it('expires after one move', () => {
      let board = getPuzzleInitialBoard('4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1');
      board = applyUciMoveToBoard(board, 'd7d5').nextBoard;
      board = applyUciMoveToBoard(board, 'e1e2').nextBoard;
      board = applyUciMoveToBoard(board, 'e8e7').nextBoard;
      expect(
        getLegalDestinations(board, 'white', { file: 'e', rank: 5 }).map(
          (d) => `${d.file}${d.rank}`,
        ),
      ).not.toContain('d6');
    });

    it('removes the captured pawn when played', () => {
      const board = getPuzzleInitialBoard('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
      const { nextBoard, isCapture } = applyUciMoveToBoard(board, 'e5d6');
      expect(isCapture).toBe(true);
      expect(nextBoard[3][3]).toBeNull(); // d5 pawn gone
      expect(nextBoard[2][3]).toMatchObject({ type: 'pawn', color: 'white' });
    });
  });

  it('keeps the old permissive behaviour for a bare placement (no FEN fields)', () => {
    // Custom puzzles may supply only the piece placement.
    const d = dests('4k3/8/8/8/8/8/8/4K2R', 'white', 'e', 1);
    expect(d).toContain('g1');
  });

  it('does not leak context between different puzzles', () => {
    const a = getPuzzleInitialBoard('4k3/8/8/8/8/8/8/4K2R w - - 0 1');
    const b = getPuzzleInitialBoard('4k3/8/8/8/8/8/8/4K2R w K - 0 1');
    const at = (board: typeof a) =>
      getLegalDestinations(board, 'white', { file: 'e', rank: 1 }).map(
        (d) => `${d.file}${d.rank}`,
      );
    expect(at(a)).not.toContain('g1');
    expect(at(b)).toContain('g1');
  });
});
