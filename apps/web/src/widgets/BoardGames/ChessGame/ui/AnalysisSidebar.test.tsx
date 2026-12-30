import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { enMessages } from '@/shared/i18n/messages/games/chess/en';
import { AnalysisSidebar } from './AnalysisSidebar';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string | number>) => {
      const path = key.replace(/^games\./, '').split('.');
      let value: unknown = enMessages;
      for (const k of path) {
        value =
          value && typeof value === 'object'
            ? (value as Record<string, unknown>)[k]
            : undefined;
      }
      if (typeof value !== 'string') return key;
      return value.replace(/\{\{(\w+)\}\}/g, (_, p: string) =>
        String(params?.[p] ?? ''),
      );
    },
  }),
}));

function setup(over: Partial<Parameters<typeof AnalysisSidebar>[0]> = {}) {
  const props = {
    fenInput: '',
    onFenInputChange: vi.fn(),
    onLoadFen: vi.fn(),
    onFlipBoard: vi.fn(),
    onReset: vi.fn(),
    onUndo: vi.fn(),
    canUndo: false,
    eval_: null,
    analyzing: false,
    moveHistory: [] as string[],
    currentTurnColor: 'white' as const,
    onCopyFen: vi.fn(),
    fenOutput: '',
    ...over,
  };
  render(<AnalysisSidebar {...props} />);
  return props;
}

describe('AnalysisSidebar', () => {
  it('labels the FEN field so it is reachable by name', () => {
    setup();
    expect(screen.getByLabelText('FEN')).toHaveAttribute(
      'placeholder',
      'Paste FEN here...',
    );
  });

  it('wires every toolbar action', () => {
    const p = setup({ canUndo: true });
    fireEvent.click(screen.getByRole('button', { name: 'Flip' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Load' }));
    fireEvent.click(screen.getByRole('button', { name: 'Copy FEN' }));
    expect(p.onFlipBoard).toHaveBeenCalled();
    expect(p.onReset).toHaveBeenCalled();
    expect(p.onUndo).toHaveBeenCalled();
    expect(p.onLoadFen).toHaveBeenCalled();
    expect(p.onCopyFen).toHaveBeenCalled();
  });

  it('disables undo when there is nothing to undo', () => {
    setup({ canUndo: false });
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
  });

  it('shows translated empty and computing states', () => {
    const { unmount } = render(<></>);
    unmount();
    setup();
    expect(screen.getByText('Load a position to analyze')).toBeInTheDocument();
    expect(screen.getByText('Moves (0)')).toBeInTheDocument();
    expect(
      screen.getByText('Click pieces on the board to make moves'),
    ).toBeInTheDocument();
  });

  it('shows the computing state while analyzing', () => {
    setup({ analyzing: true });
    expect(screen.getByText('Computing...')).toBeInTheDocument();
  });

  it('never submits a surrounding form by accident', () => {
    setup();
    for (const b of screen.getAllByRole('button'))
      expect(b).toHaveAttribute('type', 'button');
  });
});
