import { describe, expect, it } from 'vitest';
import { diffBackgammon } from './moveAnnouncement';
import type { BackgammonClientState } from '../types';

function state(
  over: Partial<BackgammonClientState> & {
    p?: Record<number, [string, number]>;
  } = {},
): BackgammonClientState {
  const points = Array.from({ length: 24 }, () => ({
    playerId: null as string | null,
    count: 0,
  }));
  for (const [idx, [playerId, count]] of Object.entries(over.p ?? {})) {
    points[Number(idx)] = { playerId, count };
  }
  return {
    phase: 'move',
    points,
    bar: {},
    borneOff: {},
    dice: [],
    rolledDice: null,
    currentTurnIndex: 0,
    playerOrder: ['a', 'b'],
    players: [],
    winnerId: null,
    isDraw: false,
    logs: [],
    ...over,
  } as BackgammonClientState;
}

describe('diffBackgammon', () => {
  it('detects a roll', () => {
    const prev = state({ phase: 'roll' });
    const next = state({ phase: 'move', rolledDice: [3, 5] });
    expect(diffBackgammon(prev, next)).toEqual({
      kind: 'roll',
      playerId: 'a',
      dice: [3, 5],
    });
  });
  it('detects a simple move', () => {
    const prev = state({ p: { 5: ['a', 2] } });
    const next = state({ p: { 5: ['a', 1], 2: ['a', 1] } });
    expect(diffBackgammon(prev, next)).toEqual({
      kind: 'move',
      playerId: 'a',
      from: 5,
      to: 2,
      hit: false,
    });
  });
  it('detects a hit', () => {
    const prev = state({ p: { 5: ['a', 1], 2: ['b', 1] } });
    const next = state({ p: { 2: ['a', 1] }, bar: { b: 1 } });
    expect(diffBackgammon(prev, next)).toMatchObject({
      from: 5,
      to: 2,
      hit: true,
    });
  });
  it('detects entering from the bar and bearing off', () => {
    expect(
      diffBackgammon(
        state({ bar: { a: 1 } }),
        state({ p: { 20: ['a', 1] }, bar: { a: 0 } }),
      ),
    ).toMatchObject({ from: 'bar', to: 20 });
    expect(
      diffBackgammon(
        state({ p: { 1: ['a', 1] } }),
        state({ borneOff: { a: 1 } }),
      ),
    ).toMatchObject({ from: 1, to: 'off' });
  });
  it('stays silent when nothing moved', () => {
    expect(diffBackgammon(state(), state())).toBeNull();
  });
});
