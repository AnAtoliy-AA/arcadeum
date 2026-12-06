import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ReplayControls } from './ReplayControls';
import { useReplayStore } from '../store/replayStore';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReplayDetail } from '../lib/types';
import {
  fixtureToReplay,
  type ReplayFixture,
} from '../lib/__fixtures__/fixture.types';

const fixture = JSON.parse(
  readFileSync(
    join(__dirname, '../lib/__fixtures__/tic_tac_toe_v1.json'),
    'utf8',
  ),
) as ReplayFixture;
const mockReplay: ReplayDetail = fixtureToReplay(fixture);
const TOTAL = fixture.frames.length;

describe('ReplayControls', () => {
  const mockT = vi.fn(
    (key: string, params?: Record<string, string | number>) => {
      if (key === 'games.replay.controls.stepCounter' && params) {
        return `Move ${params.current} / ${params.total}`;
      }
      return key;
    },
  );

  beforeEach(() => {
    useReplayStore.getState().reset();
    useReplayStore.getState().loadReplay(mockReplay);
    mockT.mockClear();
  });

  it('renders control buttons and step counter', () => {
    render(<ReplayControls t={mockT} />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.getByText(`Move 0 / ${TOTAL}`)).toBeInTheDocument();
  });

  it('navigates forward and backward', () => {
    render(<ReplayControls t={mockT} />);

    const nextBtn = screen.getByLabelText('games.replay.controls.next');
    fireEvent.click(nextBtn);

    expect(useReplayStore.getState().currentStep).toBe(1);

    const prevBtn = screen.getByLabelText('games.replay.controls.prev');
    fireEvent.click(prevBtn);

    expect(useReplayStore.getState().currentStep).toBe(0);
  });

  it('jumps to the last move and disables forward controls there', () => {
    render(<ReplayControls t={mockT} />);

    fireEvent.click(screen.getByLabelText('games.replay.controls.last'));

    expect(useReplayStore.getState().currentStep).toBe(TOTAL);
    expect(screen.getByLabelText('games.replay.controls.next')).toBeDisabled();
    expect(screen.getByLabelText('games.replay.controls.prev')).toBeEnabled();
  });

  it('disables playback when the replay has no steps', () => {
    useReplayStore
      .getState()
      .loadReplay({ ...mockReplay, frames: [], initialState: {} });
    render(<ReplayControls t={mockT} />);

    expect(screen.getByLabelText('games.replay.controls.play')).toBeDisabled();
    expect(screen.getByText('Move 0 / 0')).toBeInTheDocument();
  });

  it('changes playback speed on click', () => {
    render(<ReplayControls t={mockT} />);

    const speed2x = screen.getByText('2x');
    fireEvent.click(speed2x);

    expect(useReplayStore.getState().playbackSpeed).toBe(2);
  });
});
