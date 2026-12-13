import { PlayerStatsService } from './player-stats.service';

/**
 * Stats writes are idempotent per (userId, sessionId) across BOTH paths:
 * the live post-match recordGameResult and the client POST /games/stats
 * sync. In-memory models emulate `$setOnInsert` upserts with the unique
 * (userId, sessionId) index and `$inc` on the aggregate.
 */
describe('PlayerStatsService idempotent stats', () => {
  interface Rec {
    userId: string;
    sessionId: string;
    result: string;
    gameId: string;
  }
  type Filter = Record<string, { $eq: string }>;
  interface UpdateOp {
    updateOne: {
      filter: Filter;
      update: {
        $setOnInsert?: Rec;
        $inc?: Record<string, number>;
      };
    };
  }

  let records: Rec[];
  let stats: Map<string, Record<string, number>>;
  let service: PlayerStatsService;

  const statOf = (userId: string, gameId = 'chess_v1') =>
    stats.get(`${userId}:${gameId}`) ?? {};

  beforeEach(() => {
    records = [];
    stats = new Map();
    const recordModel = {
      bulkWrite: (ops: UpdateOp[]) => {
        const upsertedIds: Record<number, string> = {};
        ops.forEach((op, i) => {
          const { filter, update } = op.updateOne;
          const exists = records.some(
            (r) =>
              r.userId === filter.userId.$eq &&
              r.sessionId === filter.sessionId.$eq,
          );
          if (!exists && update.$setOnInsert) {
            records.push({ ...update.$setOnInsert });
            upsertedIds[i] = `id-${records.length}`;
          }
        });
        return Promise.resolve({ upsertedIds });
      },
    };
    const statsModel = {
      bulkWrite: (ops: UpdateOp[]) => {
        for (const { updateOne } of ops) {
          const key = `${updateOne.filter.userId.$eq}:${updateOne.filter.gameId.$eq}`;
          const row = stats.get(key) ?? {};
          for (const [k, v] of Object.entries(updateOne.update.$inc ?? {})) {
            row[k] = (row[k] ?? 0) + v;
          }
          stats.set(key, row);
        }
        return Promise.resolve({});
      },
    };
    service = new PlayerStatsService(statsModel as never, recordModel as never);
  });

  const live = (sessionId?: string) =>
    service.recordGameResult(
      ['alice', 'bob'],
      'chess_v1',
      ['alice'],
      false,
      sessionId,
    );

  const clientSync = (userId: string, sessionId: string, result: 'won') =>
    service.syncRecords(userId, [
      { gameId: 'chess_v1', result, sessionId, timestamp: 1 },
    ]);

  it('live path counts each player once', async () => {
    await live('s1');
    expect(statOf('alice')).toMatchObject({ totalGames: 1, wins: 1 });
    expect(statOf('bob')).toMatchObject({ totalGames: 1, losses: 1 });
  });

  it('a retried live write does not double count', async () => {
    await live('s1');
    await live('s1');
    expect(statOf('alice').totalGames).toBe(1);
    expect(statOf('bob').totalGames).toBe(1);
  });

  it('live write after the client already synced does not double count', async () => {
    await clientSync('alice', 's1', 'won');
    await live('s1');
    expect(statOf('alice')).toMatchObject({ totalGames: 1, wins: 1 });
    // bob never synced: the live path still records him.
    expect(statOf('bob')).toMatchObject({ totalGames: 1, losses: 1 });
    expect(records).toHaveLength(2);
  });

  it('client sync after the live write is reported as a duplicate', async () => {
    await live('s1');
    const res = await clientSync('alice', 's1', 'won');
    expect(res).toEqual({ synced: 0, duplicates: 1 });
    expect(statOf('alice').totalGames).toBe(1);
  });

  it('client sync dedupes repeated sessions within one batch', async () => {
    const res = await service.syncRecords('alice', [
      { gameId: 'chess_v1', result: 'won', sessionId: 's1', timestamp: 1 },
      { gameId: 'chess_v1', result: 'won', sessionId: 's1', timestamp: 1 },
      { gameId: 'chess_v1', result: 'lost', sessionId: 's2', timestamp: 2 },
    ]);
    expect(res).toEqual({ synced: 2, duplicates: 1 });
    expect(statOf('alice')).toMatchObject({
      totalGames: 2,
      wins: 1,
      losses: 1,
    });
  });

  it('a partial client batch still counts its new sessions', async () => {
    await live('s1');
    const res = await service.syncRecords('alice', [
      { gameId: 'chess_v1', result: 'won', sessionId: 's1', timestamp: 1 },
      { gameId: 'chess_v1', result: 'won', sessionId: 's2', timestamp: 2 },
    ]);
    expect(res).toEqual({ synced: 1, duplicates: 1 });
    expect(statOf('alice')).toMatchObject({ totalGames: 2, wins: 2 });
  });

  it('without a sessionId the live path still increments', async () => {
    await live();
    await live();
    expect(statOf('alice').totalGames).toBe(2);
    expect(records).toHaveLength(0);
  });

  it('never records bots (bot- or bot_) or anonymous players', async () => {
    await service.recordGameResult(
      ['alice', 'bot-1', 'bot_magnus', 'anon_x'],
      'chess_v1',
      ['alice'],
      true,
      's1',
    );
    expect([...stats.keys()]).toEqual(['alice:chess_v1']);
    expect(statOf('alice')).toMatchObject({ botGames: 1, botWins: 1 });
  });
});
