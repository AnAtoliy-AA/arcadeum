import type { Model } from 'mongoose';
import { GameReplayService } from './game-replay.service';
import type { GameReplay } from '../schemas/game-replay.schema';
import type { GameSession } from '../schemas/game-session.schema';
import type { GameRoom } from '../schemas/game-room.schema';
import type { GameSessionSummary } from '../sessions/game-sessions.service';
import type { ActivityFeedService } from '../activity-feed/activity-feed.service';

function chain<T>(value: T) {
  const q = {
    select: () => q,
    lean: () => q,
    sort: () => q,
    exec: () => Promise.resolve(value),
  };
  return q;
}

const START = { kind: 'tic_tac_toe', board: [[null]], winLine: null };
const FRAMES = [
  {
    action: 'place_mark',
    actorId: 'u1',
    at: '2026-11-29T00:00:01.000Z',
    snapshot: START,
  },
  {
    action: 'place_mark',
    actorId: 'bot-2',
    at: '2026-11-29T00:00:02.000Z',
    snapshot: START,
  },
];

const session: GameSessionSummary = {
  id: 'sess-1',
  roomId: 'room-1',
  gameId: 'tic_tac_toe_v1',
  engine: 'tic_tac_toe_v1',
  status: 'completed',
  state: {
    players: [],
    logs: [
      {
        id: 'l1',
        type: 'action',
        message: 'Mark placed at (0, 0)',
        createdAt: '2026-11-29T00:00:01.000Z',
        senderId: 'u1',
      },
    ],
    board: [['u1']],
    gameResult: { winnerIds: [], isDraw: true },
  },
  createdAt: '2026-11-29T00:00:00.000Z',
  updatedAt: '2026-11-29T00:00:09.000Z',
};

const room = {
  participants: [{ userId: 'u1' }, { userId: 'bot-2' }],
  gameOptions: {},
} as unknown as GameRoom;

function setup(recorded: unknown) {
  const create = jest.fn((doc: Record<string, unknown>) =>
    Promise.resolve({ ...doc, createdAt: new Date('2026-11-29T00:00:10Z') }),
  );
  const replayModel = { create } as unknown as Model<GameReplay>;
  const sessionModel = {
    findById: () => chain(recorded),
  } as unknown as Model<GameSession>;
  const service = new GameReplayService(replayModel, sessionModel);
  return { service, create };
}

describe('GameReplayService.createReplay', () => {
  it('stores recorded frames (format 2) without the final state', async () => {
    const { service, create } = setup({
      replayStart: START,
      replayFrames: FRAMES,
    });
    const summary = await service.createReplay(session, room);

    expect(summary?.totalMoves).toBe(2);
    const doc = create.mock.calls[0][0];
    expect(doc).toMatchObject({
      format: 2,
      start: START,
      frames: FRAMES,
      initialState: {},
      totalMoves: 2,
      result: { winnerIds: [], isDraw: true },
    });
  });

  it('keeps the legacy format for sessions without recorded frames', async () => {
    const { service, create } = setup({});
    await service.createReplay(session, room);

    const doc = create.mock.calls[0][0];
    expect(doc.format).toBeUndefined();
    expect(doc.frames).toBeUndefined();
    expect(doc.initialState).toMatchObject({ board: [['u1']] });
    expect(doc.totalMoves).toBe(1);
  });
});

describe('GameReplayService.getReplay actors', () => {
  const stored = {
    replayId: 'rp-1',
    roomId: 'room-1',
    sessionId: 'sess-1',
    gameId: 'tic_tac_toe_v1',
    playerIds: ['u1', 'u2', 'bot-3'],
    players: [
      { id: 'u1', displayName: 'Player' },
      { id: 'u2', displayName: 'Kid' },
      { id: 'bot-3', displayName: 'Bot' },
    ],
    initialState: {},
    actions: [],
    totalMoves: 0,
    durationMs: 0,
    createdAt: new Date('2026-11-29T00:00:00Z'),
  };

  function serviceWithFeed(feed?: Partial<ActivityFeedService>) {
    const replayModel = {
      findOne: () => chain(stored),
    } as unknown as Model<GameReplay>;
    return new GameReplayService(
      replayModel,
      {} as Model<GameSession>,
      undefined,
      feed as ActivityFeedService | undefined,
    );
  }

  it('uses current public names and blanks private accounts', async () => {
    const service = serviceWithFeed({
      resolveActors: jest.fn().mockResolvedValue({
        u1: {
          kind: 'user',
          name: 'Alice',
          profileId: 'u1',
          avatarId: 'a1',
          frameId: null,
          role: null,
        },
        u2: {
          kind: 'hidden',
          name: null,
          profileId: null,
          avatarId: null,
          frameId: null,
          role: null,
        },
        'bot-3': {
          kind: 'bot',
          name: null,
          profileId: null,
          avatarId: null,
          frameId: null,
          role: null,
        },
      }),
    });

    const replay = await service.getReplay('rp-1');

    expect(replay?.players.map((p) => p.displayName)).toEqual([
      'Alice',
      '',
      '',
    ]);
    expect(replay?.players.map((p) => p.actor?.kind)).toEqual([
      'user',
      'hidden',
      'bot',
    ]);
    expect(replay?.players[0].actor?.avatarId).toBe('a1');
  });

  it('falls back to stored names when actors cannot be resolved', async () => {
    const service = serviceWithFeed({
      resolveActors: jest.fn().mockRejectedValue(new Error('db down')),
    });
    const replay = await service.getReplay('rp-1');
    expect(replay?.players.map((p) => p.displayName)).toEqual([
      'Player',
      'Kid',
      'Bot',
    ]);
  });
});
