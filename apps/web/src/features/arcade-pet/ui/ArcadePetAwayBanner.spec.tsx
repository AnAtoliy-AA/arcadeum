import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ArcadePetAwayBanner } from './ArcadePetAwayBanner';
import { mockUseTranslation } from '../test/mock-translation';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => mockUseTranslation(),
}));

describe('ArcadePetAwayBanner', () => {
  it('announces the summary and can be dismissed', () => {
    const onDismiss = vi.fn();
    render(
      <ArcadePetAwayBanner
        summary={{
          petName: 'Bit',
          awayMs: 5 * 60 * 60 * 1000,
          hungerDrop: 20,
          growthHoursGained: 1.5,
          stageBefore: 'egg',
          stageAfter: 'baby',
        }}
        onDismiss={onDismiss}
      />,
    );
    const banner = screen.getByRole('status');
    expect(banner).toHaveTextContent('You were away for 5h 0m.');
    expect(banner).toHaveTextContent(
      'Bit got hungrier: fullness dropped by 20%.',
    );
    expect(banner).toHaveTextContent('Growth: +1h 30m.');
    expect(banner).toHaveTextContent('Now a Baby!');
    fireEvent.click(screen.getByTestId('pet-away-summary-dismiss'));
    expect(onDismiss).toHaveBeenCalled();
  });

  it('never prints "grew 0h" and drops the growth sentence when nothing grew', () => {
    render(
      <ArcadePetAwayBanner
        summary={{
          petName: 'Bioluminescent Slime',
          awayMs: 2 * 60 * 60 * 1000 + 38 * 60_000,
          hungerDrop: 11,
          growthHoursGained: 0,
          stageBefore: 'teen',
          stageAfter: 'teen',
        }}
        onDismiss={vi.fn()}
      />,
    );
    const banner = screen.getByRole('status');
    expect(banner).toHaveTextContent('You were away for 2h 38m.');
    expect(banner).toHaveTextContent(
      'Bioluminescent Slime got hungrier: fullness dropped by 11%.',
    );
    expect(banner.textContent).not.toMatch(/grew|0h/);
  });
});
