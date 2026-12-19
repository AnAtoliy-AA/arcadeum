import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { PromotionModal } from './PromotionModal';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

function setup(isOpen = true) {
  const onSelect = vi.fn();
  const onCancel = vi.fn();
  render(
    <PromotionModal
      isOpen={isOpen}
      color="white"
      onSelect={onSelect}
      onCancel={onCancel}
    />,
  );
  return { onSelect, onCancel };
}

describe('PromotionModal', () => {
  it('renders nothing when closed', () => {
    setup(false);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('uses translation keys, not hardcoded English', () => {
    setup();
    expect(
      screen.getByText('games.chess_v1.status.promotionHint'),
    ).toBeTruthy();
    expect(screen.getByText('games.chess_v1.board.pieces.queen')).toBeTruthy();
    expect(screen.getByText('games.chess_v1.controls.cancel')).toBeTruthy();
  });

  it('focuses the first (queen) option on open', () => {
    setup();
    expect(document.activeElement).toBe(screen.getByTestId('promote-queen'));
  });

  it('selects with Q/R/B/N shortcuts', () => {
    const { onSelect } = setup();
    fireEvent.keyDown(window, { key: 'n' });
    fireEvent.keyDown(window, { key: 'R' });
    expect(onSelect).toHaveBeenNthCalledWith(1, 'knight');
    expect(onSelect).toHaveBeenNthCalledWith(2, 'rook');
  });

  it('cancels on Escape and ignores modified keys', () => {
    const { onSelect, onCancel } = setup();
    fireEvent.keyDown(window, { key: 'q', ctrlKey: true });
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
