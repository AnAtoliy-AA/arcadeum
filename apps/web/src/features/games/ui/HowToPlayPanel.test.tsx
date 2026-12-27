import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HowToPlayPanel } from './HowToPlayPanel';
import { GameRulesModal } from './GameRulesModal';

const RULES = [
  { badge: '🎯', title: 'Goal', body: 'Capture the king.' },
  { badge: '♟', title: 'Moves', body: 'Pieces move in their own way.' },
];

function renderPanel(gameId = 'chess_v1') {
  return render(
    <HowToPlayPanel gameId={gameId}>
      <GameRulesModal
        open
        onClose={() => {}}
        title="Rules"
        rules={RULES}
        panel
      />
    </HowToPlayPanel>,
  );
}

describe('HowToPlayPanel', () => {
  beforeEach(() => localStorage.clear());

  it('is open by default and shows the rule cards without a modal', () => {
    renderPanel();
    const panel = screen.getByTestId('how-to-play-panel');
    expect(panel.hasAttribute('open')).toBe(true);
    expect(screen.getByText('Capture the king.')).toBeTruthy();
    expect(screen.queryByTestId('rules-modal')).toBeNull();
  });

  it('remembers a collapsed choice per game', async () => {
    const first = renderPanel('chess_v1');
    const panel = screen.getByTestId('how-to-play-panel') as HTMLDetailsElement;
    panel.open = false;
    fireEvent(panel, new Event('toggle'));
    await waitFor(() =>
      expect(localStorage.getItem('arcadeum.howToPlay.chess_v1')).toBe(
        'collapsed',
      ),
    );
    first.unmount();

    const second = renderPanel('chess_v1');
    await waitFor(() =>
      expect(screen.getByTestId('how-to-play-panel').hasAttribute('open')).toBe(
        false,
      ),
    );
    second.unmount();
    renderPanel('checkers_v1');
    expect(screen.getByTestId('how-to-play-panel').hasAttribute('open')).toBe(
      true,
    );
  });

  it('survives blocked storage', () => {
    const spy = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
      configurable: true,
    });
    try {
      renderPanel();
      expect(screen.getByTestId('how-to-play-panel')).toBeTruthy();
    } finally {
      if (spy) Object.defineProperty(window, 'localStorage', spy);
    }
  });

  it('the modal still renders its own chrome when not in panel mode', () => {
    render(
      <GameRulesModal open onClose={() => {}} title="Rules" rules={RULES} />,
    );
    expect(screen.getByTestId('rules-modal')).toBeTruthy();
  });
});
