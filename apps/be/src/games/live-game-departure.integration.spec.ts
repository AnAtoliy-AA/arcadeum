import { GameSessionsService } from './sessions/game-sessions.service';
import { GamePostMatchService } from './game-post-match.service';
import { createRealXpSettings, type FakeUsers } from '../xp/xp-test-fakes';

/**
 * Integration-style (no DB): games that end WITHOUT a final engine action
 * (a player leaves, the host closes the room, no human is left) must run
 * the same post-match pipeline as a normal finish, and bots that live only
 * in the engine state (Critical, Sea Battle) must apply the bot XP rate.
 * Uses the REAL GameSessionsService, GamePostMatchService and
 * XpSettingsService (default rates: win 100, loss 40, bot coefficient 0.2).
 */
describe('live game departures run post-match', () => {
  interface FakePlayer {
    playerId: string;
    alive: boolean;
  }
  interface FakeState extends Record<string, unknown> {
    players: FakePlayer[];
    over?: boolean;
    winners?: string[];
  }
  interface FakeSessionDoc {
    _id: { toString(): string };
    roomId: string;
    gameId: string;
    engine: string;
    status: 'active' | 'completed';
    state: Record<string, unknown>;
    replayFrames?: Record<string, unknown>[];
    postMatchProcessedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
    markModified: () => void;
    save: () => Promise<void>;
  }

  let doc: FakeSessionDoc;
  let users: FakeUsers;
  let sessions: GameSessionsService;
  let roomParticipants: jest.Mock;
  let withRemovePlayer: boolean;
  let endOnMove: boolean;

  const state = (): FakeState => doc.state as FakeState;
  const players = (...ids: string[]): FakePlayer[] =>
    ids.map((playerId) => ({ playerId, alive: true }));

  function buildEngine() {
    const others = (s: FakeState, id: string) =>
      s.players.filter((p) => p.playerId !== id).map((p) => p.playerId);
    const base = {
      executeAction: (
        s: FakeState,
        action: string,
        ctx: { userId: string },
      ) => {
        if (action === 'forfeit') {
          return {
            success: true,
            state: { ...s, over: true, winners: others(s, ctx.userId) },
          };
        }
        return {
          success: true,
          state: endOnMove ? { ...s, over: true, winners: [ctx.userId] } : s,
        };
      },
      isGameOver: (s: FakeState) => s.over === true,
      getResult: (s: FakeState) => ({
        winnerIds: s.winners ?? [],
        isDraw: false,
      }),
      getWinners: (s: FakeState) => s.winners ?? [],
    };
    if (!withRemovePlayer) return base;
    return {
      ...base,
      removePlayer: (s: FakeState, id: string) => {
        const next: FakeState = {
          ...s,
          players: s.players.map((p) =>
            p.playerId === id ? { ...p, alive: false } : p,
          ),
        };
        const alive = next.players.filter((p) => p.alive);
        if (alive.length === 1) {
          next.over = true;
          next.winners = [alive[0].playerId];
        }
        return { success: true, state: next };
      },
    };
  }

  beforeEach(() => {
    withRemovePlayer = false;
    endOnMove = false;
    users = { alice: { xp: 0 }, bob: { xp: 0 } };
    doc = {
      _id: { toString: () => 'sess-1' },
      roomId: 'room-1',
      gameId: 'fake_v1',
      engine: 'fake_v1',
      status: 'active',
      state: { players: players('alice', 'bob') },
      // Legacy session (no replay recording) counts as already played.
      replayFrames: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
      markModified: () => undefined,
      save: () => Promise.resolve(),
    };

    const sessionModel = {
      findById: () => {
        const query = {
          exec: () => Promise.resolve(doc),
          select: () => query,
          lean: () => query,
        };
        return query;
      },
      findOneAndUpdate: () => ({
        exec: () => {
          if (doc.postMatchProcessedAt) return Promise.resolve(null);
          doc.postMatchProcessedAt = new Date();
          return Promise.resolve(doc);
        },
      }),
    };
    sessions = new GameSessionsService(
      sessionModel as never,
      { getEngine: () => buildEngine() } as never,
    );

    roomParticipants = jest.fn().mockResolvedValue(['alice', 'bob']);
    const noop = jest.fn().mockResolvedValue(undefined);
    const postMatch = new GamePostMatchService(
      { onGameCompleted: noop } as never,
      {
        getDefinitions: jest.fn().mockResolvedValue([]),
        checkAndUnlockWithDefinitions: noop,
      } as never,
      sessions,
      {} as never,
      { getNumber: jest.fn().mockResolvedValue(0) } as never,
      {
        recordGameResult: noop,
        getRecentForms: jest.fn().mockResolvedValue(new Map()),
      } as never,
      {} as never,
      createRealXpSettings(users),
      {
        recordEvent: noop,
        recordMatch: noop,
        recordLevelUp: noop,
        recordAchievements: noop,
        recordWinStreak: noop,
      } as never,
      {
        getRoomParticipants: roomParticipants,
        updateRoomStatus: noop,
        getRoomRaw: jest.fn().mockResolvedValue(null),
        getRoom: jest.fn().mockResolvedValue({ gameOptions: {} }),
      } as never,
      { syncInMatch: noop } as never,
      { archiveSessionToAtlas: noop } as never,
      { createReplay: noop } as never,
      { recordRankedResult: noop } as never,
    );
    postMatch.onModuleInit();
  });

  const leave = (userId: string, allowForfeit = true) =>
    sessions.departPlayer('sess-1', userId, { allowForfeit });

  describe('leaving a 1v1 game (engine forfeit)', () => {
    it('gives the opponent a win and the leaver a loss', async () => {
      const result = await leave('alice');
      expect(result?.status).toBe('completed');
      expect(users.bob?.xp).toBe(100);
      expect(users.alice?.xp).toBe(40);
    });

    it('still credits the leaver after they left the room', async () => {
      roomParticipants.mockResolvedValue(['bob']);
      await leave('alice');
      expect(users.alice?.xp).toBe(40);
    });

    it('still credits everyone when the room is already gone', async () => {
      roomParticipants.mockRejectedValue(new Error('Room not found'));
      await leave('alice');
      expect(users.bob?.xp).toBe(100);
      expect(users.alice?.xp).toBe(40);
    });

    it('never awards twice when both players leave', async () => {
      await leave('alice');
      await leave('bob');
      expect(users.bob?.xp).toBe(100);
      expect(users.alice?.xp).toBe(40);
    });

    it('aborts a game left before any move: no rewards for anyone', async () => {
      doc.replayFrames = [];
      const result = await leave('alice');
      expect(result?.status).toBe('completed');
      expect(state().gameResult).toMatchObject({ aborted: true });
      expect(doc.postMatchProcessedAt).toBeInstanceOf(Date);
      expect(users.alice?.xp).toBe(0);
      expect(users.bob?.xp).toBe(0);
    });

    it('a kick never forfeits on the target behalf', async () => {
      const result = await leave('bob', false);
      expect(result?.status).toBe('active');
      expect(users.alice?.xp).toBe(0);
      expect(users.bob?.xp).toBe(0);
    });

    it('ignores someone who is not a player (spectator)', async () => {
      const result = await leave('carol');
      expect(result?.status).toBe('active');
      expect(doc.postMatchProcessedAt).toBeUndefined();
    });
  });

  describe('games with removePlayer (Critical / Sea Battle)', () => {
    beforeEach(() => {
      withRemovePlayer = true;
    });

    it('ends the game for the last remaining player', async () => {
      const result = await leave('alice');
      expect(result?.status).toBe('completed');
      expect(users.bob?.xp).toBe(100);
      expect(users.alice?.xp).toBe(40);
    });

    it('a human leaving a bot table loses at the bot rate', async () => {
      roomParticipants.mockResolvedValue(['alice']);
      doc.state = { players: players('alice', 'bot-1', 'bot-2') };
      const result = await leave('alice');
      expect(result?.status).toBe('completed');
      expect(state().gameResult).toMatchObject({
        winnerIds: ['bot-1', 'bot-2'],
        reason: 'no_humans',
      });
      expect(users.alice?.xp).toBe(8);
    });
  });

  describe('bots that are not room participants', () => {
    it('a win against a state-only bot pays the bot rate, not PvP', async () => {
      endOnMove = true;
      roomParticipants.mockResolvedValue(['alice']);
      doc.state = { players: players('alice', 'bot-1') };
      await sessions.executeAction({
        sessionId: 'sess-1',
        action: 'move',
        userId: 'alice',
      });
      expect(users.alice?.xp).toBe(20);
    });

    it('recognises bot_ ids as bots too', async () => {
      endOnMove = true;
      roomParticipants.mockResolvedValue(['alice']);
      doc.state = { players: players('alice', 'bot_magnus') };
      await sessions.executeAction({
        sessionId: 'sess-1',
        action: 'move',
        userId: 'alice',
      });
      expect(users.alice?.xp).toBe(20);
    });
  });

  describe('no humans left (bot services)', () => {
    it('keeps the state and records the eliminated human as a loss', async () => {
      roomParticipants.mockResolvedValue(['alice']);
      doc.state = {
        players: [
          { playerId: 'alice', alive: false },
          { playerId: 'bot-1', alive: true },
          { playerId: 'bot-2', alive: true },
        ],
      };
      const result = await sessions.concludeWithoutHumans('sess-1');
      expect(result?.status).toBe('completed');
      expect(state().players).toHaveLength(3);
      expect(state().gameResult).toMatchObject({
        winnerIds: ['bot-1', 'bot-2'],
      });
      expect(users.alice?.xp).toBe(8);
    });

    it('is a no-op for a session that already finished', async () => {
      doc.status = 'completed';
      await expect(sessions.concludeWithoutHumans('sess-1')).resolves.toBe(
        null,
      );
      expect(doc.postMatchProcessedAt).toBeUndefined();
    });
  });
});
