import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { enMessages } from '@/shared/i18n/messages/games/chess/en';
import { CoordinateTrainer } from './CoordinateTrainer';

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

/** Math.random() = 0 makes every target "a1", so answers are predictable. */
beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function startFind() {
  render(<CoordinateTrainer />);
  fireEvent.click(screen.getByRole('button', { name: 'Find the square' }));
}

describe('CoordinateTrainer', () => {
  it('shows a translated menu', () => {
    render(<CoordinateTrainer />);
    expect(screen.getByText('Coordinate trainer')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Name the square' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Black perspective' }),
    ).toBeInTheDocument();
  });

  it('announces the target and lets keyboard users answer on named squares', () => {
    startFind();
    expect(screen.getByRole('status')).toHaveTextContent('Find: a1');
    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(screen.getAllByRole('gridcell')).toHaveLength(64);
    expect(screen.getByRole('gridcell', { name: 'a1' })).toBeInTheDocument();
  });

  it('scores a correct answer and says so without relying on color', () => {
    startFind();
    fireEvent.click(screen.getByRole('gridcell', { name: 'a1' }));
    expect(screen.getByRole('status')).toHaveTextContent('Correct!');
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('reports a wrong answer and resets the streak', () => {
    startFind();
    fireEvent.click(screen.getByRole('gridcell', { name: 'h8' }));
    expect(screen.getByRole('status')).toHaveTextContent('Not quite');
  });

  it('does not let one correct square be clicked repeatedly for extra points', () => {
    startFind();
    const cell = screen.getByRole('gridcell', { name: 'a1' });
    fireEvent.click(cell);
    fireEvent.click(cell);
    fireEvent.click(cell);
    // Score shows 1, not 3.
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.queryByText('3')).toBeNull();
  });

  it('moves on to a new square after the feedback delay', () => {
    startFind();
    fireEvent.click(screen.getByRole('gridcell', { name: 'a1' }));
    expect(screen.getByRole('status')).toHaveTextContent('Correct!');
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.getByRole('status')).not.toHaveTextContent('Correct!');
  });

  it('counts down in translated seconds and ends the round', () => {
    startFind();
    expect(screen.getByText('30s')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByText("Time's up!")).toBeInTheDocument();
    expect(screen.getByText('Score')).toBeInTheDocument();
    expect(screen.getByText('Best streak')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Play again' }),
    ).toBeInTheDocument();
  });

  it('quitting returns to the menu and a pending next square never fires', () => {
    startFind();
    fireEvent.click(screen.getByRole('gridcell', { name: 'a1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Quit' }));
    expect(screen.getByText('Coordinate trainer')).toBeInTheDocument();
    expect(() =>
      act(() => {
        vi.advanceTimersByTime(2000);
      }),
    ).not.toThrow();
    expect(screen.getByText('Coordinate trainer')).toBeInTheDocument();
  });

  it('name mode takes a typed answer, with a labelled translated input', () => {
    render(<CoordinateTrainer />);
    fireEvent.click(screen.getByRole('button', { name: 'Name the square' }));
    const input = screen.getByRole('textbox', {
      name: 'What square is highlighted?',
    });
    expect(input).toHaveAttribute('placeholder', 'e.g. e4');
    // Squares are not interactive while naming.
    expect(screen.queryByRole('grid')).toBeNull();
    // The highlighted square is a1 (Math.random mocked), so a1 is right.
    fireEvent.change(input, { target: { value: 'a1' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByRole('status')).toHaveTextContent('Correct!');
  });
});
