import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { enMessages } from '@/shared/i18n/messages/games/chess/en';
import { PgnImportModal } from './PgnImportModal';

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

function setup(isOpen = true) {
  const onClose = vi.fn();
  const onImport = vi.fn();
  render(
    <PgnImportModal isOpen={isOpen} onClose={onClose} onImport={onImport} />,
  );
  return { onClose, onImport };
}

const paste = (value: string) =>
  fireEvent.change(screen.getByRole('textbox'), { target: { value } });

describe('PgnImportModal', () => {
  it('renders nothing when closed', () => {
    setup(false);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('is a labelled modal dialog and focuses the text area', () => {
    setup();
    const dialog = screen.getByRole('dialog', { name: 'Import PGN' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('textbox')).toHaveFocus();
    expect(screen.getByRole('textbox')).toHaveAccessibleName('Paste PGN text');
  });

  it('closes on Escape and with the close button', () => {
    const { onClose } = setup();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('asks for a PGN when the field is empty', () => {
    const { onImport } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Import' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please paste a PGN');
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
    expect(onImport).not.toHaveBeenCalled();
  });

  it('reports a PGN with no moves, then clears the error as you type', () => {
    setup();
    paste('[Event "x"]\n\n*');
    fireEvent.click(screen.getByRole('button', { name: 'Import' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    paste('1. e4');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('names the move it could not play', () => {
    const { onImport } = setup();
    paste('1. e4 e5 2. Ke5 *');
    fireEvent.click(screen.getByRole('button', { name: 'Import' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Move 2: "Ke5" is not a legal move here.',
    );
    expect(onImport).not.toHaveBeenCalled();
  });

  it('imports a valid game with its final position, then closes', () => {
    const { onImport, onClose } = setup();
    paste('1. e4 e5 2. Nf3 Nc6 *');
    fireEvent.click(screen.getByRole('button', { name: 'Import' }));
    expect(onImport).toHaveBeenCalledTimes(1);
    const [game] = onImport.mock.calls[0];
    expect(game.moves).toHaveLength(4);
    expect(game.variant).toBe('standard');
    expect(game.finalFen.split(' ')[0]).toBe(
      'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R',
    );
    expect(onClose).toHaveBeenCalled();
  });
});
