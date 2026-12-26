import {
  render,
  screen,
  fireEvent,
  within,
  waitFor,
} from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { enMessages } from '@/shared/i18n/messages/games/chess/en';
import { BoardEditor } from './BoardEditor';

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

const output = () => screen.getByLabelText('FEN output') as HTMLInputElement;

describe('BoardEditor', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });

  it('shows translated chrome and labelled FEN fields', () => {
    render(<BoardEditor />);
    expect(screen.getByText('Board editor')).toBeInTheDocument();
    expect(screen.getByLabelText('FEN input')).toHaveAttribute(
      'placeholder',
      'Paste FEN here...',
    );
    expect(output()).toHaveValue(
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    );
  });

  it('names palette pieces and reflects the selection', () => {
    render(<BoardEditor />);
    const knight = screen.getByRole('button', { name: 'White knight' });
    expect(knight).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(knight);
    expect(knight).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Erase' }));
    expect(screen.getByRole('button', { name: 'Erase' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(knight).toHaveAttribute('aria-pressed', 'false');
  });

  it('flips the turn and updates the FEN output', () => {
    render(<BoardEditor />);
    fireEvent.click(screen.getByRole('button', { name: 'Black' }));
    expect(screen.getByRole('button', { name: 'Black' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(output().value.split(' ')[1]).toBe('b');
  });

  it('toggles castling rights with accessible names', () => {
    render(<BoardEditor />);
    const wk = screen.getByRole('button', { name: 'White, kingside' });
    expect(wk).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(wk);
    expect(wk).toHaveAttribute('aria-pressed', 'false');
    expect(output().value.split(' ')[2]).toBe('Qkq');
  });

  it('loads a translated preset position', () => {
    render(<BoardEditor />);
    fireEvent.click(screen.getByRole('button', { name: 'Sicilian Defense' }));
    expect(output().value.split(' ')[0]).toBe(
      'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR',
    );
  });

  it('keeps knights as knights in the FEN after editing', () => {
    render(<BoardEditor />);
    fireEvent.click(screen.getByRole('button', { name: 'White, queenside' }));
    const placement = output().value.split(' ')[0];
    expect(placement.match(/K/g)).toHaveLength(1);
    expect(placement.match(/N/g)).toHaveLength(2);
  });

  it('gives feedback when copying the FEN', async () => {
    render(<BoardEditor />);
    const group = screen.getByLabelText('FEN output').closest('div')!;
    fireEvent.click(within(group).getByRole('button', { name: 'Copy FEN' }));
    await waitFor(() =>
      expect(
        within(group).getByRole('button', { name: 'Copied!' }),
      ).toBeInTheDocument(),
    );
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(output().value);
  });

  it('reports a failed copy', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
    });
    render(<BoardEditor />);
    const group = screen.getByLabelText('FEN output').closest('div')!;
    fireEvent.click(within(group).getByRole('button', { name: 'Copy FEN' }));
    await waitFor(() =>
      expect(
        within(group).getByRole('button', { name: 'Copy failed' }),
      ).toBeInTheDocument(),
    );
  });
});
