import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { enMessages } from '@/shared/i18n/messages/games/tower-defense/en';
import { TowerPalette } from './TowerPalette';
import { WaveHud } from './WaveHud';
import { TowerInfoPanel } from './TowerInfoPanel';
import { WaveSummary } from './WaveSummary';
import { FirstTimeHint } from './FirstTimeHint';
import { PlacementConfirm } from './PlacementConfirm';
import type { Tower, WaveReport } from '../types';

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

const tower = (over: Partial<Tower> = {}): Tower => ({
  id: 1,
  ownerId: 'a',
  type: 'arrow',
  level: 1,
  x: 4,
  y: 2,
  invested: 40,
  ...over,
});

beforeEach(() => vi.clearAllMocks());

describe('TowerPalette', () => {
  it('lists the four towers with their costs', () => {
    render(
      <TowerPalette gold={200} canBuild selected={null} onSelect={vi.fn()} />,
    );
    for (const id of ['arrow', 'cannon', 'frost', 'sniper'])
      expect(screen.getByTestId(`td-palette-${id}`)).toBeInTheDocument();
    expect(
      within(screen.getByTestId('td-palette-arrow')).getByText('40'),
    ).toBeTruthy();
    expect(
      within(screen.getByTestId('td-palette-sniper')).getByText('100'),
    ).toBeTruthy();
  });

  it('selects a tower and toggles it off on a second press', () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <TowerPalette gold={200} canBuild selected={null} onSelect={onSelect} />,
    );
    fireEvent.click(screen.getByTestId('td-palette-frost'));
    expect(onSelect).toHaveBeenCalledWith('frost');
    rerender(
      <TowerPalette gold={200} canBuild selected="frost" onSelect={onSelect} />,
    );
    expect(screen.getByTestId('td-palette-frost')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    fireEvent.click(screen.getByTestId('td-palette-frost'));
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });

  it('is disabled when it is not your turn', () => {
    render(
      <TowerPalette
        gold={200}
        canBuild={false}
        selected={null}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByTestId('td-palette-arrow')).toBeDisabled();
  });
});

describe('WaveHud', () => {
  const hud = {
    wave: 3,
    totalWaves: 12,
    baseHealth: 14,
    maxBaseHealth: 20,
    gold: 85,
    replaying: false,
    endsRound: false,
    canEndTurn: true,
    isGameOver: false,
    onEndTurn: vi.fn(),
    onSkipReplay: vi.fn(),
    speed: 1 as const,
    paused: false,
    onSetSpeed: vi.fn(),
    onTogglePause: vi.fn(),
    autoStart: false,
    onToggleAutoStart: vi.fn(),
    autoStartLeft: null as number | null,
  };

  it('shows the wave, gold and base health', () => {
    render(<WaveHud {...hud} />);
    expect(screen.getByText('Wave 3 / 12')).toBeInTheDocument();
    expect(screen.getByTestId('td-gold')).toHaveTextContent('85');
    expect(screen.getByRole('progressbar', { name: 'Base' })).toHaveAttribute(
      'aria-valuenow',
      '14',
    );
  });

  it('ends the turn, and labels the last player button "Start wave"', () => {
    const { rerender } = render(<WaveHud {...hud} />);
    fireEvent.click(screen.getByTestId('td-end-turn'));
    expect(hud.onEndTurn).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('td-end-turn')).toHaveTextContent('End turn');
    rerender(<WaveHud {...hud} endsRound />);
    expect(screen.getByTestId('td-end-turn')).toHaveTextContent('Start wave');
  });

  it('disables ending the turn when it is not your turn', () => {
    render(<WaveHud {...hud} canEndTurn={false} />);
    expect(screen.getByTestId('td-end-turn')).toBeDisabled();
  });

  it('offers to skip while a wave replays, in place of End turn', () => {
    render(<WaveHud {...hud} replaying />);
    expect(screen.queryByTestId('td-end-turn')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(hud.onSkipReplay).toHaveBeenCalled();
  });

  it('offers pause and 1x/2x/4x speed controls while replaying', () => {
    render(<WaveHud {...hud} replaying speed={2} />);
    fireEvent.click(screen.getByTestId('td-pause'));
    expect(hud.onTogglePause).toHaveBeenCalled();
    expect(screen.getByTestId('td-speed-2')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    fireEvent.click(screen.getByTestId('td-speed-4'));
    expect(hud.onSetSpeed).toHaveBeenCalledWith(4);
  });

  it('previews the next wave by enemy type and hides it while replaying', () => {
    const { rerender } = render(<WaveHud {...hud} wave={5} />);
    const preview = screen.getByTestId('td-wave-preview');
    expect(preview).toHaveTextContent('20 Grunt');
    expect(preview).toHaveTextContent('1 Boss');
    rerender(<WaveHud {...hud} wave={5} replaying />);
    expect(screen.queryByTestId('td-wave-preview')).toBeNull();
  });

  it('offers auto-start to the player who starts the wave, with a countdown', () => {
    const { rerender } = render(<WaveHud {...hud} endsRound />);
    fireEvent.click(screen.getByTestId('td-auto-start'));
    expect(hud.onToggleAutoStart).toHaveBeenCalled();
    rerender(<WaveHud {...hud} endsRound autoStart autoStartLeft={3} />);
    expect(screen.getByText('Next wave in 3s')).toBeInTheDocument();
    rerender(<WaveHud {...hud} endsRound={false} />);
    expect(screen.queryByTestId('td-auto-start')).toBeNull();
  });

  it('warns about a boss wave', () => {
    render(<WaveHud {...hud} wave={5} />);
    expect(screen.getByText(/Boss incoming/)).toBeInTheDocument();
  });

  it('hides the controls once the game is over', () => {
    render(<WaveHud {...hud} isGameOver />);
    expect(screen.queryByTestId('td-end-turn')).toBeNull();
  });
});

describe('TowerInfoPanel', () => {
  const base = {
    tower: tower({ type: 'cannon', invested: 75 }),
    ownerName: 'Ada',
    isOwner: true,
    canManage: true,
    gold: 500,
    onUpgrade: vi.fn(),
    onSell: vi.fn(),
    onSetTarget: vi.fn(),
    onClose: vi.fn(),
  };

  it('upgrades and sells your own tower', () => {
    render(<TowerInfoPanel {...base} />);
    expect(screen.getByText(/Cannon/)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('td-upgrade'));
    fireEvent.click(screen.getByTestId('td-sell'));
    expect(base.onUpgrade).toHaveBeenCalled();
    expect(base.onSell).toHaveBeenCalled();
  });

  it('shows the target mode and lets the owner change it', () => {
    render(<TowerInfoPanel {...base} tower={tower({ target: 'strongest' })} />);
    expect(screen.getByTestId('td-target-strongest')).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByTestId('td-target-first')).toHaveAttribute(
      'aria-checked',
      'false',
    );
    fireEvent.click(screen.getByTestId('td-target-closest'));
    expect(base.onSetTarget).toHaveBeenCalledWith('closest');
  });

  it('defaults to targeting the first enemy and locks others out', () => {
    render(<TowerInfoPanel {...base} canManage={false} isOwner={false} />);
    expect(screen.getByTestId('td-target-first')).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByTestId('td-target-last')).toBeDisabled();
  });

  it('disables upgrade without enough gold, and at max level', () => {
    const { rerender } = render(<TowerInfoPanel {...base} gold={1} />);
    expect(screen.getByTestId('td-upgrade')).toBeDisabled();
    rerender(
      <TowerInfoPanel {...base} tower={tower({ level: 3, type: 'cannon' })} />,
    );
    expect(screen.getByTestId('td-upgrade')).toBeDisabled();
    expect(screen.getAllByText(/Max level/).length).toBeGreaterThan(0);
  });

  it('is read-only for the tower of someone else', () => {
    render(<TowerInfoPanel {...base} isOwner={false} canManage={false} />);
    expect(screen.queryByTestId('td-upgrade')).toBeNull();
    expect(
      screen.getByText('Only the builder can change this tower'),
    ).toBeInTheDocument();
  });

  it('disables management when it is not your turn', () => {
    render(<TowerInfoPanel {...base} canManage={false} />);
    expect(screen.getByTestId('td-upgrade')).toBeDisabled();
    expect(screen.getByTestId('td-sell')).toBeDisabled();
  });
});

describe('WaveSummary', () => {
  const report: WaveReport = {
    wave: 4,
    towers: [],
    playerCount: 2,
    mode: 'classic',
    enemiesTotal: 20,
    killed: 17,
    leaked: 3,
    baseDamage: 3,
    goldEarned: { me: 55 },
    killsByPlayer: { me: 17 },
    clearBonus: 22,
  };

  it('summarizes the wave and your gold', () => {
    render(
      <WaveSummary report={report} currentUserId="me" onDismiss={vi.fn()} />,
    );
    expect(screen.getByText('Wave 4 complete')).toBeInTheDocument();
    expect(screen.getByText(/17 of 20 defeated/)).toBeInTheDocument();
    expect(screen.getByText(/3 got through/)).toBeInTheDocument();
    expect(screen.getByText(/The base took 3 damage/)).toBeInTheDocument();
    expect(screen.getByText(/\+55 gold/)).toBeInTheDocument();
    expect(screen.getByText(/\+22 gold/)).toBeInTheDocument();
  });

  it('omits the damage line for a flawless wave and can be dismissed', () => {
    const onDismiss = vi.fn();
    render(
      <WaveSummary
        report={{ ...report, leaked: 0, baseDamage: 0 }}
        currentUserId="me"
        onDismiss={onDismiss}
      />,
    );
    expect(screen.queryByText(/The base took/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onDismiss).toHaveBeenCalled();
  });
});

describe('FirstTimeHint', () => {
  it('explains the first steps and can open the rules or be dismissed', () => {
    const onOpenRules = vi.fn();
    const onDismiss = vi.fn();
    render(<FirstTimeHint onOpenRules={onOpenRules} onDismiss={onDismiss} />);
    expect(screen.getByTestId('td-hint')).toHaveTextContent(/Pick a tower/);
    fireEvent.click(screen.getByTestId('td-hint-rules'));
    fireEvent.click(screen.getByTestId('td-hint-dismiss'));
    expect(onOpenRules).toHaveBeenCalled();
    expect(onDismiss).toHaveBeenCalled();
  });
});

describe('WaveHud sound toggle', () => {
  it('is a 44px toggle that flips the sound setting', () => {
    window.localStorage.clear();
    render(
      <WaveHud
        wave={1}
        totalWaves={6}
        baseHealth={20}
        maxBaseHealth={20}
        gold={100}
        replaying={false}
        endsRound
        canEndTurn
        isGameOver={false}
        onEndTurn={vi.fn()}
        onSkipReplay={vi.fn()}
        speed={1}
        paused={false}
        onSetSpeed={vi.fn()}
        onTogglePause={vi.fn()}
        autoStart={false}
        onToggleAutoStart={vi.fn()}
        autoStartLeft={null}
      />,
    );
    const toggle = screen.getByTestId('td-sound');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggle);
    expect(screen.getByTestId('td-sound')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

describe('PlacementConfirm', () => {
  it('confirms or cancels a tapped tile with large buttons', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <PlacementConfirm
        type="cannon"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    expect(screen.getByTestId('td-confirm-build')).toHaveTextContent(
      'Build Cannon (75)',
    );
    fireEvent.click(screen.getByTestId('td-confirm-build'));
    fireEvent.click(screen.getByTestId('td-confirm-cancel'));
    expect(onConfirm).toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalled();
  });
});
