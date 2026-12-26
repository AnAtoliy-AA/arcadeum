import { describe, it, expect } from 'vitest';
import bankJson from '../../data/lichess-puzzle-bank.json';
import {
  expandPuzzleBank,
  loadPuzzleBank,
  pickDailyFromBank,
  pickFromBank,
  type PuzzleBankRow,
} from '../puzzle-bank';
import { THEME_CATEGORIES } from '../curated-puzzles';

const bank = expandPuzzleBank(bankJson as PuzzleBankRow[]);

describe('puzzle bank data', () => {
  it('has 500-1000 well formed puzzles', () => {
    expect(bank.length).toBeGreaterThanOrEqual(500);
    expect(bank.length).toBeLessThanOrEqual(1000);
    const ids = new Set(bank.map((p) => p.puzzleId));
    expect(ids.size).toBe(bank.length);
    for (const p of bank) {
      expect(p.fen.split(' ')).toHaveLength(6);
      expect(p.moves.length).toBeGreaterThan(0);
      for (const m of p.moves)
        expect(m).toMatch(/^[a-h][1-8][a-h][1-8][qrbn]?$/);
    }
  });

  it('covers every requested theme across several rating bands', () => {
    const wanted = [
      'mateIn1',
      'mateIn2',
      'mateIn3',
      'fork',
      'pin',
      'backRankMate',
      'endgame',
    ];
    for (const theme of wanted) {
      const list = bank.filter((p) => p.themes.includes(theme));
      expect(list.length, theme).toBeGreaterThan(30);
      expect(Math.min(...list.map((p) => p.rating))).toBeLessThan(1100);
      expect(Math.max(...list.map((p) => p.rating))).toBeGreaterThan(1800);
    }
  });

  it('mate-in-N puzzles have the matching line length', () => {
    for (const p of bank.filter((x) => x.themes.includes('mateIn1'))) {
      expect(p.moves).toHaveLength(1);
    }
    for (const p of bank.filter((x) => x.themes.includes('mateIn3'))) {
      expect(p.moves).toHaveLength(5);
    }
  });

  it('every filter chip theme (except all) exists in the bank', () => {
    for (const cat of THEME_CATEGORIES) {
      if (cat.id === 'all') continue;
      expect(
        bank.some((p) => p.themes.includes(cat.id)),
        cat.id,
      ).toBe(true);
    }
  });
});

describe('puzzle bank selection', () => {
  it('lazily loads the bank', async () => {
    const loaded = await loadPuzzleBank();
    expect(loaded.length).toBe(bank.length);
  });

  it('daily puzzle is stable within a UTC day and rotates across days', () => {
    const a = pickDailyFromBank(bank, new Date('2026-12-27T01:00:00Z'));
    const b = pickDailyFromBank(bank, new Date('2026-12-27T23:00:00Z'));
    const c = pickDailyFromBank(bank, new Date('2026-12-28T01:00:00Z'));
    expect(a?.puzzleId).toBe(b?.puzzleId);
    expect(c?.puzzleId).not.toBe(a?.puzzleId);
    expect(a!.rating).toBeLessThanOrEqual(1800);
  });

  it('daily rotation does not repeat for at least 300 days', () => {
    const start = Date.UTC(2026, 0, 1);
    const ids = new Set<string>();
    for (let i = 0; i < 300; i++) {
      ids.add(
        pickDailyFromBank(bank, new Date(start + i * 86_400_000))!.puzzleId,
      );
    }
    expect(ids.size).toBe(300);
  });

  it('picks near the requested rating and theme', () => {
    for (let i = 0; i < 20; i++) {
      const p = pickFromBank(bank, 1500, 'fork', () => i / 20)!;
      expect(p.themes).toContain('fork');
      expect(Math.abs(p.rating - 1500)).toBeLessThanOrEqual(600);
    }
  });

  it('returns null for an empty bank', () => {
    expect(pickFromBank([], 1200)).toBeNull();
    expect(pickDailyFromBank([], new Date())).toBeNull();
  });
});
