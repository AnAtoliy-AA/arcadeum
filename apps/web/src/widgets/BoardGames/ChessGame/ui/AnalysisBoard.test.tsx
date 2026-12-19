import { render } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AnalysisBoard } from './AnalysisBoard';

const explorerFens: string[] = [];

vi.mock('@/features/analysis/ui/OpeningExplorer', () => ({
  OpeningExplorer: ({ fen }: { fen: string }) => {
    explorerFens.push(fen);
    return <div data-testid="explorer">{fen}</div>;
  },
}));
vi.mock('@/features/analysis/lib/stockfish-api', () => ({
  analyzePositionWithStockfish: vi.fn(() => Promise.resolve(null)),
}));
vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('AnalysisBoard FEN', () => {
  beforeEach(() => {
    explorerFens.length = 0;
    if (typeof globalThis.ResizeObserver === 'undefined') {
      (globalThis as Record<string, unknown>).ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  });

  it('writes knights as N/n, not as kings', () => {
    render(<AnalysisBoard />);
    expect(explorerFens.at(-1)).toBe(
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    );
  });

  it('opens at a supplied position (e.g. an imported game)', () => {
    render(<AnalysisBoard initialFen="4k3/8/8/8/8/8/8/4K3 b - - 0 1" />);
    expect(explorerFens.at(-1)).toMatch(/^4k3\/8\/8\/8\/8\/8\/8\/4K3 b /);
  });

  it('falls back to the start position for an unusable FEN', () => {
    for (const bad of ['garbage', '8/8/8/8/8/8/8/8 w - - 0 1', '', null]) {
      explorerFens.length = 0;
      const { unmount } = render(<AnalysisBoard initialFen={bad} />);
      expect(explorerFens.at(-1)).toBe(
        'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      );
      unmount();
    }
  });
});
