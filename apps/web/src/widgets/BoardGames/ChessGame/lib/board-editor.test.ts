import { describe, it, expect } from 'vitest';
import { enTools } from '@/shared/i18n/messages/games/chess/tools-en';
import { INITIAL_FEN } from './fen-state';
import {
  PIECE_PALETTE,
  PRESET_POSITIONS,
  boardToFen,
  parseEditorFen,
} from './board-editor';

const placement = (fen: string) => fen.split(' ')[0];
const ALL_CASTLING = {
  whiteKingSide: true,
  whiteQueenSide: true,
  blackKingSide: true,
  blackQueenSide: true,
};

describe('boardToFen', () => {
  it('writes the start position exactly', () => {
    const parsed = parseEditorFen(INITIAL_FEN)!;
    expect(
      boardToFen(parsed.board, 'white', ALL_CASTLING, '-').split(' ')[0],
    ).toBe(placement(INITIAL_FEN));
  });

  it('writes knights as n/N, never as kings', () => {
    const parsed = parseEditorFen(INITIAL_FEN)!;
    const out = placement(boardToFen(parsed.board, 'white', ALL_CASTLING, '-'));
    expect(out).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
    // Exactly one king per side: this is what the old charAt(0) broke.
    expect(out.match(/k/g)).toHaveLength(1);
    expect(out.match(/K/g)).toHaveLength(1);
    expect(out.match(/n/g)).toHaveLength(2);
    expect(out.match(/N/g)).toHaveLength(2);
  });

  it('writes turn, castling rights and en passant', () => {
    const { board } = parseEditorFen(INITIAL_FEN)!;
    expect(
      boardToFen(
        board,
        'black',
        { ...ALL_CASTLING, whiteQueenSide: false, blackKingSide: false },
        'e3',
      ),
    ).toBe(`${placement(INITIAL_FEN)} b Kq e3 0 1`);
    expect(
      boardToFen(
        board,
        'white',
        {
          whiteKingSide: false,
          whiteQueenSide: false,
          blackKingSide: false,
          blackQueenSide: false,
        },
        '-',
      ).split(' ')[2],
    ).toBe('-');
  });
});

describe('parseEditorFen', () => {
  it('reads turn, castling and en passant', () => {
    const parsed = parseEditorFen(
      'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b Kq e6 0 2',
    )!;
    expect(parsed.turn).toBe('black');
    expect(parsed.castling).toEqual({
      whiteKingSide: true,
      whiteQueenSide: false,
      blackKingSide: false,
      blackQueenSide: true,
    });
    expect(parsed.ep).toBe('e6');
  });
});

describe('preset positions', () => {
  it.each(PRESET_POSITIONS.map((p) => [p.id, p.fen] as const))(
    '%s survives a parse and write round trip',
    (_id, fen) => {
      const parsed = parseEditorFen(fen)!;
      const out = boardToFen(
        parsed.board,
        parsed.turn,
        parsed.castling,
        parsed.ep,
      );
      expect(placement(out)).toBe(placement(fen));
    },
  );

  it('has a translation for every preset (no drift)', () => {
    expect(PRESET_POSITIONS.map((p) => p.id).sort()).toEqual(
      Object.keys(enTools.presets).sort(),
    );
  });
});

describe('piece palette', () => {
  it('offers all twelve pieces once', () => {
    const keys = new Set(PIECE_PALETTE.map((p) => `${p.color}-${p.type}`));
    expect(keys.size).toBe(12);
  });
});
