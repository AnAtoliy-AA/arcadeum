import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildReplayTimeline, timelineMoveCount } from './timeline';
import {
  fixtureToLegacyReplay,
  fixtureToReplay,
  type ReplayFixture,
} from './__fixtures__/fixture.types';
import type { ReplayTimeline, TimelineStep } from './timeline.types';

const FIXTURE_DIR = join(__dirname, '__fixtures__');

function loadFixture(gameId: string): ReplayFixture {
  return JSON.parse(
    readFileSync(join(FIXTURE_DIR, `${gameId}.json`), 'utf8'),
  ) as ReplayFixture;
}

const ALL_GAMES = readdirSync(FIXTURE_DIR)
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.replace(/\.json$/, ''));

const EXPECTED_KIND: Record<string, string> = {
  tic_tac_toe_v1: 'tic_tac_toe',
  chess_v1: 'chess',
  checkers_v1: 'checkers',
  go_v1: 'go',
  sea_battle_v1: 'sea_battle',
  backgammon_v1: 'backgammon',
  pachisi_v1: 'race',
  cat_dash_v1: 'race',
  critical_v1: 'table',
  cascade_v1: 'table',
  hearts_v1: 'table',
  spades_v1: 'table',
  texas_holdem_v1: 'table',
  tower_defense_v1: 'tower_defense',
};

function steps(timeline: ReplayTimeline): TimelineStep[] {
  if (timeline.mode !== 'steps') {
    throw new Error(`expected steps, got ${timeline.mode}`);
  }
  return timeline.steps;
}

describe('buildReplayTimeline: recorded games (format 2)', () => {
  it('has a fixture for every game that offers replays', () => {
    expect(ALL_GAMES.sort()).toEqual(Object.keys(EXPECTED_KIND).sort());
  });

  for (const gameId of Object.keys(EXPECTED_KIND)) {
    describe(gameId, () => {
      const fixture = loadFixture(gameId);
      const replay = fixtureToReplay(fixture);
      const timeline = buildReplayTimeline(replay);

      it('steps from the start position through every recorded move', () => {
        const all = steps(timeline);
        expect(all).toHaveLength(fixture.frames.length + 1);
        expect(timelineMoveCount(timeline)).toBe(fixture.frames.length);
        expect(all[0].action).toBeNull();
        expect(all.at(-1)?.snapshot).toEqual(fixture.frames.at(-1)?.snapshot);
      });

      it('renders every position with the game board', () => {
        for (const step of steps(timeline)) {
          expect(step.snapshot?.kind).toBe(EXPECTED_KIND[gameId]);
        }
      });

      it('changes the position as moves are played', () => {
        const all = steps(timeline);
        const first = JSON.stringify(all[0].snapshot);
        expect(all.some((s) => JSON.stringify(s.snapshot) !== first)).toBe(
          true,
        );
      });

      it('attributes each move to a player', () => {
        const ids = new Set(replay.playerIds);
        const players = ['user-1', 'bot-2', 'bot-3', 'bot-4'];
        for (const step of steps(timeline).slice(1)) {
          expect(players).toContain(step.actorId);
          expect(step.action).toEqual(expect.any(String));
        }
        expect(ids.size).toBeGreaterThan(0);
      });
    });
  }
});

describe('buildReplayTimeline: tic-tac-toe position by position', () => {
  const fixture = loadFixture('tic_tac_toe_v1');
  const all = steps(buildReplayTimeline(fixtureToReplay(fixture)));

  it('starts empty and adds exactly one mark per move', () => {
    const marks = all.map((s) =>
      s.snapshot?.kind === 'tic_tac_toe'
        ? s.snapshot.board.flat().filter(Boolean).length
        : -1,
    );
    expect(marks).toEqual(all.map((_, i) => i));
  });

  it('is not empty at move 2 (the reported bug)', () => {
    const snap = all[2].snapshot;
    expect(snap?.kind).toBe('tic_tac_toe');
    if (snap?.kind === 'tic_tac_toe') {
      expect(snap.board.flat().filter(Boolean)).toHaveLength(2);
    }
  });
});

describe('buildReplayTimeline: legacy replays', () => {
  for (const gameId of ['tic_tac_toe_v1', 'chess_v1', 'go_v1']) {
    it(`${gameId}: rebuilds every move and ends on the recorded position`, () => {
      const fixture = loadFixture(gameId);
      const legacy = steps(buildReplayTimeline(fixtureToLegacyReplay(fixture)));
      const recorded = steps(buildReplayTimeline(fixtureToReplay(fixture)));
      expect(legacy).toHaveLength(recorded.length);
      for (const [i, step] of legacy.entries()) {
        const expected = recorded[i].snapshot;
        if (
          step.snapshot?.kind === 'tic_tac_toe' &&
          expected?.kind === 'tic_tac_toe'
        ) {
          expect(step.snapshot.board).toEqual(expected.board);
        } else if (
          step.snapshot?.kind === 'chess' &&
          expected?.kind === 'chess'
        ) {
          expect(step.snapshot.rows).toEqual(expected.rows);
        } else if (step.snapshot?.kind === 'go' && expected?.kind === 'go') {
          expect(step.snapshot.rows).toEqual(expected.rows);
          expect(step.snapshot.captures).toEqual(expected.captures);
        } else {
          throw new Error(`unexpected snapshot at ${i}`);
        }
      }
    });
  }

  it('pachisi: shows the final position when moves cannot be rebuilt', () => {
    const fixture = loadFixture('pachisi_v1');
    const timeline = buildReplayTimeline(fixtureToLegacyReplay(fixture));
    expect(timeline.mode).toBe('final');
    if (timeline.mode === 'final') {
      expect(timeline.final).toEqual(fixture.frames.at(-1)?.snapshot);
    }
  });

  it('tic-tac-toe: falls back to the final position on a corrupt move log', () => {
    const replay = fixtureToLegacyReplay(loadFixture('tic_tac_toe_v1'));
    replay.actions = replay.actions.map((a) => ({
      ...a,
      payload: { message: '??' },
    }));
    expect(buildReplayTimeline(replay).mode).toBe('final');
  });

  it('is unavailable when nothing usable was stored', () => {
    const replay = fixtureToLegacyReplay(loadFixture('tic_tac_toe_v1'));
    replay.initialState = {};
    expect(buildReplayTimeline(replay).mode).toBe('unavailable');
    expect(buildReplayTimeline({ ...replay, gameId: 'glimworm_v1' }).mode).toBe(
      'unavailable',
    );
  });

  it('is unavailable when recorded frames carry no snapshots', () => {
    const replay = fixtureToReplay(loadFixture('tic_tac_toe_v1'));
    replay.start = null;
    replay.frames = replay.frames?.map((f) => ({ ...f, snapshot: null }));
    expect(buildReplayTimeline(replay).mode).toBe('unavailable');
  });
});
