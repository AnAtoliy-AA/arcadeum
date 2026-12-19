import { render, screen, fireEvent } from '@testing-library/react';
import { createRef } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { enMessages } from '@/shared/i18n/messages/games/chess/en';
import { ChessKeyboardInput } from './ChessKeyboardInput';
import type {
  KeyboardMoveError,
  UseKeyboardMoveInputResult,
} from '../hooks/useKeyboardMoveInput';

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

function input(
  over: {
    active?: boolean;
    error?: KeyboardMoveError | null;
    inputValue?: string;
  } = {},
): UseKeyboardMoveInputResult {
  return {
    state: {
      active: over.active ?? true,
      inputValue: over.inputValue ?? '',
      error: over.error ?? null,
    },
    inputRef: createRef<HTMLInputElement>(),
    onInputChange: vi.fn(),
    onSubmit: vi.fn(),
    onDismiss: vi.fn(),
  };
}

describe('ChessKeyboardInput', () => {
  it('renders nothing while inactive', () => {
    const { container } = render(
      <ChessKeyboardInput keyboardInput={input({ active: false })} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('is a labelled dialog with a labelled, non-autocorrecting field', () => {
    render(<ChessKeyboardInput keyboardInput={input()} />);
    expect(
      screen.getByRole('dialog', { name: 'Enter move (e.g. e2e4)' }),
    ).toBeInTheDocument();
    const field = screen.getByRole('textbox', {
      name: 'Move in coordinate notation, for example e2e4',
    });
    expect(field).toHaveAttribute('autocomplete', 'off');
    expect(field).toHaveAttribute('autocorrect', 'off');
    expect(field).not.toHaveAttribute('aria-invalid');
  });

  it('submits on Enter and dismisses on Escape', () => {
    const kb = input();
    render(<ChessKeyboardInput keyboardInput={kb} />);
    const field = screen.getByRole('textbox');
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(kb.onSubmit).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(field, { key: 'Escape' });
    expect(kb.onDismiss).toHaveBeenCalledTimes(1);
  });

  it('translates a format error and ties it to the field', () => {
    render(<ChessKeyboardInput keyboardInput={input({ error: 'format' })} />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Enter a move like e2e4 or d1h5');
    const field = screen.getByRole('textbox');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAttribute('aria-describedby', alert.id);
  });

  it('translates an illegal-move error', () => {
    render(<ChessKeyboardInput keyboardInput={input({ error: 'illegal' })} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Illegal move');
  });

  it('reports typing', () => {
    const kb = input();
    render(<ChessKeyboardInput keyboardInput={kb} />);
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'e2e4' },
    });
    expect(kb.onInputChange).toHaveBeenCalledWith('e2e4');
  });
});
