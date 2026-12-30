import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { describeStep } from './describeStep';
import { buildReplayTimeline } from './timeline';
import type { TimelineStep } from './timeline.types';
import {
  fixtureToReplay,
  type ReplayFixture,
} from './__fixtures__/fixture.types';

function stepsOf(gameId: string): TimelineStep[] {
  const fixture = JSON.parse(
    readFileSync(join(__dirname, `__fixtures__/${gameId}.json`), 'utf8'),
  ) as ReplayFixture;
  const timeline = buildReplayTimeline(fixtureToReplay(fixture));
  if (timeline.mode !== 'steps') throw new Error('not steppable');
  return timeline.steps;
}

function describeAll(gameId: string) {
  const steps = stepsOf(gameId);
  return steps.slice(1).map((s, i) => describeStep(steps[i], s));
}

const step = (
  action: string,
  extra: Partial<TimelineStep> = {},
): TimelineStep => ({
  snapshot: null,
  action,
  actorId: 'p1',
  ...extra,
});

describe('describeStep', () => {
  it('returns nothing for the start position', () => {
    expect(describeStep(null, { ...step('x'), action: null })).toBeNull();
  });

  it('tic-tac-toe: names the mark and its cell for every move', () => {
    for (const d of describeAll('tic_tac_toe_v1')) {
      expect(d).toMatchObject({
        kind: 'key',
        key: 'mark',
        params: {
          symbol: expect.stringMatching(/^[XO]$/),
          cell: expect.stringMatching(/^[A-C][1-3]$/),
        },
      });
    }
  });

  it('chess: uses the recorded notation', () => {
    const all = describeAll('chess_v1');
    expect(all[0]).toEqual({
      kind: 'text',
      text: expect.stringMatching(/^[a-hNBRQKO]/),
    });
    expect(all.every((d) => d?.kind === 'text')).toBe(true);
  });

  it('go: names the point of each stone', () => {
    const stones = describeAll('go_v1').filter(
      (d) => d?.kind === 'key' && d.key === 'stone',
    );
    expect(stones.length).toBeGreaterThan(10);
    expect(stones[0]).toMatchObject({
      params: { cell: expect.stringMatching(/^[A-HJ][1-9]$/) },
    });
  });

  it('checkers: names origin and destination squares', () => {
    const moves = describeAll('checkers_v1');
    const pieces = moves.filter((d) => d?.kind === 'key' && d.key === 'piece');
    expect(pieces.length).toBe(moves.length);
    expect(pieces[0]).toMatchObject({
      params: {
        from: expect.stringMatching(/^[a-h][1-8]$/),
        to: expect.stringMatching(/^[a-h][1-8]$/),
      },
    });
  });

  it('sea battle: reports hits, misses and sunk ships', () => {
    const keys = new Set(
      describeAll('sea_battle_v1').map((d) =>
        d?.kind === 'key' ? d.key : null,
      ),
    );
    expect(keys).toContain('placeShips');
    expect(keys).toContain('shotMiss');
    expect([...keys].some((k) => k === 'shotHit' || k === 'shotSunk')).toBe(
      true,
    );
  });

  it('dice games: shows the rolled values', () => {
    const rolls = describeAll('backgammon_v1').filter(
      (d) => d?.kind === 'key' && d.key === 'rolled',
    );
    expect(rolls.length).toBeGreaterThan(0);
    expect(rolls[0]).toMatchObject({
      params: { dice: expect.stringMatching(/^\d( \+ \d)?$/) },
    });
  });

  it('maps common card and poker actions', () => {
    expect(describeStep(null, step('draw_card'))).toMatchObject({
      key: 'draw',
    });
    expect(describeStep(null, step('play_card'))).toMatchObject({
      key: 'play',
    });
    expect(describeStep(null, step('bid'))).toMatchObject({ key: 'bid' });
    expect(describeStep(null, step('raise'))).toMatchObject({ key: 'raise' });
    expect(describeStep(null, step('fold'))).toMatchObject({ key: 'fold' });
    expect(describeStep(null, step('forfeit'))).toMatchObject({
      key: 'forfeit',
    });
    expect(describeStep(null, step('luna_boost'))).toMatchObject({
      key: 'ability',
    });
    expect(describeStep(null, step('roll_dice'))).toMatchObject({
      key: 'rolledPlain',
    });
    expect(describeStep(null, step('something_new'))).toMatchObject({
      key: 'move',
    });
  });
});

describe('describeStep: tower defense (recorded game)', () => {
  const steps = stepsOf('tower_defense_v1');
  const described = steps.slice(1).map((s, i) => describeStep(steps[i], s));

  it('describes every move with a localized key', () => {
    expect(described.every((d) => d?.kind === 'key')).toBe(true);
  });

  it('names the tile of a placed tower and the wave that was fought', () => {
    const kinds = new Set(
      described.map((d) => (d?.kind === 'key' ? d.key : '')),
    );
    expect(kinds.has('buildTower')).toBe(true);
    expect(kinds.has('waveFought') || kinds.has('endBuild')).toBe(true);
    const build = described.find(
      (d) => d?.kind === 'key' && d.key === 'buildTower',
    );
    expect(build?.kind === 'key' && build.params?.cell).toMatch(/^[A-J]\d$/);
  });
});
