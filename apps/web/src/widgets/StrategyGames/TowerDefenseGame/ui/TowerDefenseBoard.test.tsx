import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { enMessages } from '@/shared/i18n/messages/games/tower-defense/en';
import { TowerDefenseBoard } from './TowerDefenseBoard';
import { PATH } from '@arcadeum/games-core/games/tower-defense/tower-defense.map';
import type { Tower, WaveFrame } from '../types';

// Resolve keys against the real English messages so assertions match what
// users and screen readers get.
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

const props = {
  towers: [] as Tower[],
  frame: null as WaveFrame | null,
  selectedTowerId: null as number | null,
  placingType: null,
  ownerColors: { a: '#38bdf8' },
  disabled: false,
  onCellClick: vi.fn(),
  onTowerClick: vi.fn(),
  onDeselect: vi.fn(),
};

beforeEach(() => vi.clearAllMocks());

describe('TowerDefenseBoard', () => {
  it('renders a 10 by 7 grid, with buildable tiles as buttons', () => {
    render(<TowerDefenseBoard {...props} />);
    expect(screen.getAllByRole('gridcell')).toHaveLength(70);
    expect(screen.getAllByRole('gridcell', { name: /^Tile / })).toHaveLength(
      70 - PATH.length,
    );
    expect(
      screen.getAllByRole('gridcell', { name: /^Enemy path/ }),
    ).toHaveLength(PATH.length);
    expect(screen.getByRole('grid')).toHaveAccessibleName(
      'Tower defense map, 10 by 7 tiles',
    );
  });

  it('reports clicks on empty tiles', () => {
    render(<TowerDefenseBoard {...props} />);
    fireEvent.click(screen.getByTestId('td-tile-4-2'));
    expect(props.onCellClick).toHaveBeenCalledWith(4, 2);
  });

  it('does not treat the enemy path as clickable', () => {
    render(<TowerDefenseBoard {...props} />);
    fireEvent.click(screen.getByTestId(`td-path-${PATH[2].x}-${PATH[2].y}`));
    expect(props.onCellClick).not.toHaveBeenCalled();
  });

  it('shows a tower with its name and level, and reports tower clicks', () => {
    render(<TowerDefenseBoard {...props} towers={[tower({ level: 2 })]} />);
    const cell = screen.getByTestId('td-tile-4-2');
    expect(cell).toHaveAccessibleName('Arrow tower, level 2, tile 4, 2');
    fireEvent.click(cell);
    expect(props.onTowerClick).toHaveBeenCalledWith(1);
    expect(props.onCellClick).not.toHaveBeenCalled();
  });

  it('still lets you inspect towers when you cannot build', () => {
    render(<TowerDefenseBoard {...props} disabled towers={[tower()]} />);
    fireEvent.click(screen.getByTestId('td-tile-4-2'));
    expect(props.onTowerClick).toHaveBeenCalledWith(1);
  });

  it('draws replay enemies and shots from the current frame', () => {
    const frame: WaveFrame = {
      step: 3,
      enemies: [
        [1, 0, 4, 20, 30],
        [2, 1, 8, 18, 18],
      ],
      shots: [[1, 1]],
    };
    const { container } = render(
      <TowerDefenseBoard {...props} towers={[tower()]} frame={frame} />,
    );
    expect(screen.getAllByTestId('td-enemy')).toHaveLength(2);
    expect(container.querySelectorAll('svg line')).toHaveLength(1);
  });

  it('draws nothing extra when there is no frame', () => {
    const { container } = render(<TowerDefenseBoard {...props} />);
    expect(screen.queryAllByTestId('td-enemy')).toHaveLength(0);
    expect(container.querySelectorAll('svg line')).toHaveLength(0);
  });

  it('previews the tower range for a selected tower', () => {
    const { container } = render(
      <TowerDefenseBoard {...props} towers={[tower()]} selectedTowerId={1} />,
    );
    expect(container.querySelector('svg circle')).not.toBeNull();
  });

  it('previews the range of the tower being placed on hover', () => {
    const { container } = render(
      <TowerDefenseBoard {...props} placingType="sniper" />,
    );
    expect(container.querySelector('svg circle')).toBeNull();
    fireEvent.mouseEnter(screen.getByTestId('td-tile-4-2'));
    expect(container.querySelector('svg circle')).not.toBeNull();
  });

  it('shows damage numbers and a wave banner during a replay', () => {
    const prev: WaveFrame = {
      step: 1,
      enemies: [[1, 0, 2, 30, 30]],
      shots: [],
    };
    const cur: WaveFrame = { step: 2, enemies: [[1, 0, 3, 22, 30]], shots: [] };
    render(
      <TowerDefenseBoard
        {...props}
        prevFrame={prev}
        frame={cur}
        banner="Wave 3"
      />,
    );
    expect(screen.getByTestId('td-hit')).toHaveTextContent('-8');
    expect(screen.getByTestId('td-banner')).toHaveTextContent('Wave 3');
  });

  it('tells the player when they try to build on the enemy path', () => {
    const onInvalidCell = vi.fn();
    render(
      <TowerDefenseBoard
        {...props}
        placingType="arrow"
        onInvalidCell={onInvalidCell}
      />,
    );
    const cell = PATH[1];
    fireEvent.click(screen.getByTestId(`td-path-${cell.x}-${cell.y}`));
    expect(onInvalidCell).toHaveBeenCalledWith(cell.x, cell.y);
    expect(props.onCellClick).not.toHaveBeenCalled();
  });

  it('stays quiet when clicking the path while not placing', () => {
    const onInvalidCell = vi.fn();
    render(<TowerDefenseBoard {...props} onInvalidCell={onInvalidCell} />);
    const cell = PATH[1];
    fireEvent.click(screen.getByTestId(`td-path-${cell.x}-${cell.y}`));
    expect(onInvalidCell).not.toHaveBeenCalled();
  });
});
