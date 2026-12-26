import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatsChallengeFunnel } from './StatsChallengeFunnel';

describe('StatsChallengeFunnel', () => {
  it('shows each step with its share of created links', () => {
    render(
      <StatsChallengeFunnel
        stats={{
          windowDays: 30,
          created: 10,
          accepted: 5,
          completed: 2,
          rewarded: 1,
          payout: 20,
        }}
      />,
    );
    expect(
      screen.getByTestId('challenge-funnel-accepted').textContent,
    ).toContain('50%');
    expect(
      screen.getByTestId('challenge-funnel-rewarded').textContent,
    ).toContain('10%');
    expect(screen.getByText(/Coins paid to inviters: 20/)).toBeTruthy();
  });

  it('has an empty state', () => {
    render(
      <StatsChallengeFunnel
        stats={{
          windowDays: 30,
          created: 0,
          accepted: 0,
          completed: 0,
          rewarded: 0,
          payout: 0,
        }}
      />,
    );
    expect(screen.getByTestId('challenge-funnel-empty')).toBeTruthy();
  });

  it('has an error state when stats are unavailable', () => {
    render(<StatsChallengeFunnel stats={null} />);
    expect(screen.getByTestId('challenge-funnel-error')).toBeTruthy();
  });
});
