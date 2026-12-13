import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CloseIconButton } from './CloseIconButton';

describe('CloseIconButton', () => {
  it('keeps its accessible name and fires onClick', () => {
    const onClick = vi.fn();
    render(<CloseIconButton aria-label="Close panel" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button', { name: 'Close panel' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('rotates the glyph on hover, focus and press only when motion is allowed', () => {
    render(<CloseIconButton aria-label="Close" />);
    const glyph = screen.getByTestId('close-icon-glyph');
    expect(glyph).toHaveAttribute('aria-hidden', 'true');
    expect(glyph.className).toContain('motion-safe:group-hover:rotate-90');
    expect(glyph.className).toContain(
      'motion-safe:group-focus-visible:rotate-90',
    );
    expect(glyph.className).toContain('motion-safe:group-active:rotate-180');
    expect(glyph.className).toContain('motion-reduce:transition-none');
    expect(glyph.className).toContain('duration-200');
  });

  it('forwards test id and keeps the focus ring from Button', () => {
    render(<CloseIconButton aria-label="Close" data-testid="x-btn" />);
    expect(screen.getByTestId('x-btn').className).toContain(
      'focus-visible:ring-[var(--primary)]',
    );
  });
});
