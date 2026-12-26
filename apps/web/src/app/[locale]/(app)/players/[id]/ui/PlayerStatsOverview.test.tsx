import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PlayerStatsOverview } from './PlayerStatsOverview';

describe('PlayerStatsOverview', () => {
  it('renders total matches, victories, defeats, and draws correctly', () => {
    render(
      <PlayerStatsOverview
        wins={120}
        losses={30}
        draws={10}
        streak={5}
        rating={2450}
        rank={1}
        tier="mythic"
      />,
    );

    expect(screen.getByTestId('stat-total-games')).toHaveTextContent('160');
    expect(screen.getByTestId('stat-wins')).toHaveTextContent('120');
    expect(screen.getByTestId('stat-losses')).toHaveTextContent('30');
    expect(screen.getByTestId('stat-draws')).toHaveTextContent('10');
    expect(screen.getByText('Rank #1')).toBeInTheDocument();
    expect(screen.getByText('mythic')).toBeInTheDocument();
    expect(screen.getByText(/5 Streak/)).toBeInTheDocument();
    expect(screen.getByText('75% Win Rate')).toBeInTheDocument();
  });

  it('handles zero matches gracefully without division errors', () => {
    render(
      <PlayerStatsOverview
        wins={0}
        losses={0}
        draws={0}
        rating={1500}
        rank={500}
        tier="bronze"
      />,
    );

    expect(screen.getByTestId('stat-total-games')).toHaveTextContent('0');
    expect(screen.getByTestId('stat-wins')).toHaveTextContent('0');
    expect(screen.getByText('0% Win Rate')).toBeInTheDocument();
  });

  it('derives the level from xp so it matches the progress bar', () => {
    render(
      <PlayerStatsOverview
        wins={20}
        losses={51}
        draws={0}
        rating={1536}
        rank={3}
        tier="diamond"
        xp={1880}
      />,
    );

    const level = screen.getByTestId('stat-level');
    // 1606 <= 1880 < 3296: level 3, 274 of 1690 XP into it.
    expect(level).toHaveTextContent(/3/);
    expect(level).toHaveTextContent('274/1690 XP');
    expect(level).not.toHaveTextContent(/^Level\s*1/);
  });

  it('computes win, loss and draw rates from the same counts', () => {
    render(
      <PlayerStatsOverview
        wins={20}
        losses={51}
        draws={0}
        rating={1536}
        rank={3}
        tier="diamond"
      />,
    );

    expect(screen.getByTestId('stat-wins')).toHaveTextContent('28% win rate');
    expect(screen.getByTestId('stat-losses')).toHaveTextContent(
      '72% loss rate',
    );
    expect(screen.getByTestId('stat-draws')).toHaveTextContent('0% draw rate');
  });

  it('hides the ELO chip when it only repeats the rating', () => {
    const { rerender } = render(
      <PlayerStatsOverview
        wins={1}
        losses={1}
        draws={0}
        rating={1536}
        elo={1536}
        rank={3}
        tier="diamond"
      />,
    );
    expect(screen.queryByText('1536 ELO')).toBeNull();

    rerender(
      <PlayerStatsOverview
        wins={1}
        losses={1}
        draws={0}
        rating={1536}
        elo={1620}
        rank={3}
        tier="diamond"
      />,
    );
    expect(screen.getByText('1620 ELO')).toBeInTheDocument();
  });
});
