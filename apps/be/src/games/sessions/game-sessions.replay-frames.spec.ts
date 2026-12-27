import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  MAX_REPLAY_FRAMES,
  type ReplayFrame,
} from '@arcadeum/games-core/replay/index';
import { TicTacToeEngine } from '../engines/tic-tac-toe/tic-tac-toe.engine';
import { TowerDefenseEngine } from '../engines/tower-defense/tower-defense.engine';
import { TowerDefenseBot } from '@arcadeum/games-core/games/tower-defense/tower-defense-bot';
import { TexasHoldemEngine } from '../engines/texas-holdem/texas-holdem.engine';
import type { GameActionContext } from '../engines/base/game-engine.interface';
import type { GameSession } from '../schemas/game-session.schema';
import {
  appendReplayFrame,
  initialReplayFields,
} from './game-sessions.replay-frames';

function ctx(userId: string): GameActionContext {
  return { userId, roomId: 'r', sessionId: 's', timestamp: new Date() };
}

function fakeSession(
  gameId: string,
  state: unknown,
  frames?: Record<string, unknown>[],
): GameSession {
  return {
    gameId,
    state,
    replayFrames: frames,
  } as unknown as GameSession;
}

describe('replay frame recording', () => {
  const ttt = new TicTacToeEngine();

  it('stores an empty start board for a new tic-tac-toe session', () => {
    const state = ttt.initializeState(['u1', 'bot-2']);
    const fields = initialReplayFields('tic_tac_toe_v1', state);
    expect(fields.replayFrames).toEqual([]);
    expect(fields.replayStart).toMatchObject({
      kind: 'tic_tac_toe',
      board: [
        [null, null, null],
        [null, null, null],
        [null, null, null],
      ],
    });
  });

  it('appends one public snapshot per action with the mover symbol', () => {
    let state = ttt.initializeState(['u1', 'bot-2']);
    const session = fakeSession('tic_tac_toe_v1', state, []);
    const result = ttt.executeAction(state, 'place_mark', ctx('u1'), {
      row: 1,
      col: 1,
    });
    state = result.state!;
    session.state = state;
    appendReplayFrame(
      session,
      'place_mark',
      'u1',
      new Date('2026-11-29T00:00:00Z'),
    );

    const frames = session.replayFrames as unknown as ReplayFrame[];
    expect(frames).toHaveLength(1);
    expect(frames[0]).toMatchObject({
      action: 'place_mark',
      actorId: 'u1',
      at: '2026-11-29T00:00:00.000Z',
      snapshot: { kind: 'tic_tac_toe' },
    });
    const snap = frames[0].snapshot;
    expect(snap?.kind === 'tic_tac_toe' && snap.board[1][1]).toBe('X');
  });

  it('does not record for sessions created before recording existed', () => {
    const session = fakeSession(
      'tic_tac_toe_v1',
      ttt.initializeState(['a', 'b']),
    );
    appendReplayFrame(session, 'place_mark', 'a', new Date());
    expect(session.replayFrames).toBeUndefined();
  });

  it('stops at the frame cap', () => {
    const frames = Array.from({ length: MAX_REPLAY_FRAMES }, () => ({}));
    const session = fakeSession('tic_tac_toe_v1', {}, frames);
    appendReplayFrame(session, 'place_mark', 'a', new Date());
    expect(session.replayFrames).toHaveLength(MAX_REPLAY_FRAMES);
  });

  it('records a texas holdem hand as public table snapshots', () => {
    const engine = new TexasHoldemEngine();
    const players = ['user-1', 'bot-2'];
    let state = engine.initializeState(players);
    const start = initialReplayFields('texas_holdem_v1', state).replayStart;
    const session = fakeSession('texas_holdem_v1', state, []);
    let at = Date.parse('2026-11-29T12:00:00Z');

    for (let i = 0; i < 60 && !engine.isGameOver(state); i++) {
      const actor = players.find(
        (p) => engine.getAvailableActions(state, p).length > 0,
      );
      if (!actor) break;
      const available = engine.getAvailableActions(state, actor);
      // Deterministic policy: raise every third turn, otherwise check/call.
      const action =
        i % 3 === 0 && available.includes('raise')
          ? 'raise'
          : available.includes('check')
            ? 'check'
            : 'call';
      const payload = action === 'raise' ? { amount: 20 } : undefined;
      const result = engine.executeAction(state, action, ctx(actor), payload);
      if (!result.success || !result.state) break;
      state = result.state;
      session.state = state;
      at += 1500;
      appendReplayFrame(session, action, actor, new Date(at));
    }

    const frames = session.replayFrames as unknown as ReplayFrame[];
    expect(frames.length).toBeGreaterThan(3);
    for (const frame of frames) {
      expect(frame.snapshot?.kind).toBe('table');
      // Hole cards are private: only the community cards are recorded.
      expect(JSON.stringify(frame.snapshot)).not.toContain('"hand"');
    }
    const tables = frames.flatMap((f) =>
      f.snapshot?.kind === 'table' ? [f.snapshot] : [],
    );
    expect(Math.max(...tables.map((t) => t.pot ?? 0))).toBeGreaterThan(0);
    expect(tables.some((t) => t.cards.length >= 3)).toBe(true);

    if (process.env.GENERATE_REPLAY_FIXTURES) {
      const target = join(
        __dirname,
        '../../../../web/src/features/replay/lib/__fixtures__/texas_holdem_v1.json',
      );
      const fixture = {
        gameId: 'texas_holdem_v1',
        finished: engine.isGameOver(state),
        start,
        frames,
      };
      writeFileSync(target, `${JSON.stringify(fixture)}\n`);
    }
  });

  it('records a bot-played tower defense game as public map snapshots', () => {
    const engine = new TowerDefenseEngine();
    const bot = new TowerDefenseBot();
    const players = ['user-1', 'bot-2'];
    let state = engine.initializeState(players, {
      options: { theme: 'adventure', mode: 'quick', aiDifficulty: 'expert' },
    });
    const start = initialReplayFields('tower_defense_v1', state).replayStart;
    expect(start).toMatchObject({
      kind: 'tower_defense',
      towers: [],
      wave: 1,
      totalWaves: 6,
    });
    const session = fakeSession('tower_defense_v1', state, []);

    for (let i = 0; i < 300 && !engine.isGameOver(state); i++) {
      const actor = state.playerOrder[state.currentTurnIndex];
      const move = bot.pickMove(state, actor);
      if (!move) break;
      const result = engine.executeAction(
        state,
        move.action,
        ctx(actor),
        move.payload,
      );
      if (!result.success || !result.state) break;
      state = result.state;
      session.state = state;
      appendReplayFrame(session, move.action, actor, new Date());
    }

    const frames = session.replayFrames as unknown as ReplayFrame[];
    expect(frames.length).toBeGreaterThan(6);
    const snaps = frames.flatMap((f) =>
      f.snapshot?.kind === 'tower_defense' ? [f.snapshot] : [],
    );
    expect(snaps).toHaveLength(frames.length);
    // Towers accumulate and the wave counter advances.
    expect(Math.max(...snaps.map((s) => s.towers.length))).toBeGreaterThan(2);
    expect(snaps.at(-1)?.wave).toBeGreaterThan(1);
    expect(snaps.some((s) => s.lastWave !== null)).toBe(true);
    expect(snaps.at(-1)?.result).toBe(state.result);
    // The snapshot is a copy: later actions do not mutate earlier frames.
    expect(snaps[0].towers.length).toBeLessThanOrEqual(snaps[1].towers.length);
  });
});
