/**
 * SessionXpBackfillService integration tests: real Mongo (mongodb-memory-server)
 * and real game engines, so the atomic claim, the `$exists` filters and the
 * unique PlayerStatRecord upsert behave exactly as in production.
 */
import { Test, TestingModule } from '@nestjs/testing';
import {
  MongooseModule,
  getConnectionToken,
  getModelToken,
} from '@nestjs/mongoose';
import type { Connection, Model } from 'mongoose';
import { Types } from 'mongoose';
import { getSharedMongoUri } from '../../test/integration-helpers';
import { OCI_CONNECTION } from '../common/providers/mongo-connections.provider';
import { User, UserSchema } from '../auth/schemas/user.schema';
import {
  GameSession,
  GameSessionSchema,
} from '../games/schemas/game-session.schema';
import { GameRoom, GameRoomSchema } from '../games/schemas/game-room.schema';
import {
  PlayerStats,
  PlayerStatsSchema,
} from '../games/schemas/player-stats.schema';
import {
  PlayerStatRecord,
  PlayerStatRecordSchema,
} from '../games/schemas/player-stat-record.schema';
import { GameEnginesModule } from '../games/engines/engines.module';
import { XpSettings, XpSettingsSchema } from './schemas/xp-settings.schema';
import { XpSettingsService } from './xp-settings.service';
import { SessionXpBackfillService } from './session-xp-backfill.service';

const ALICE = '665f1b000000000000000001';
const BOB = '665f1b000000000000000002';
const CAROL = '665f1b000000000000000003';
const GHOST = '665f1b0000000000000000ff'; // valid ObjectId, no user row
const GAME = 'tic_tac_toe_v1';

describe('SessionXpBackfillService (integration)', () => {
  let moduleRef: TestingModule;
  let service: SessionXpBackfillService;
  let sessionModel: Model<GameSession>;
  let roomModel: Model<GameRoom>;
  let userModel: Model<User>;
  let statsModel: Model<PlayerStats>;
  let recordModel: Model<PlayerStatRecord>;
  let settingsModel: Model<XpSettings>;

  beforeAll(async () => {
    const uri = getSharedMongoUri();
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri, { dbName: 'xp-session-backfill' }),
        MongooseModule.forRoot(uri, {
          dbName: 'xp-session-backfill-oci',
          connectionName: OCI_CONNECTION,
        }),
        MongooseModule.forFeature([
          { name: User.name, schema: UserSchema },
          { name: XpSettings.name, schema: XpSettingsSchema },
          { name: PlayerStats.name, schema: PlayerStatsSchema },
          { name: PlayerStatRecord.name, schema: PlayerStatRecordSchema },
        ]),
        MongooseModule.forFeature(
          [
            { name: GameSession.name, schema: GameSessionSchema },
            { name: GameRoom.name, schema: GameRoomSchema },
          ],
          OCI_CONNECTION,
        ),
        GameEnginesModule,
      ],
      providers: [XpSettingsService, SessionXpBackfillService],
    }).compile();
    await moduleRef.init();

    service = moduleRef.get(SessionXpBackfillService);
    sessionModel = moduleRef.get(
      getModelToken(GameSession.name, OCI_CONNECTION),
    );
    roomModel = moduleRef.get(getModelToken(GameRoom.name, OCI_CONNECTION));
    userModel = moduleRef.get(getModelToken(User.name));
    statsModel = moduleRef.get(getModelToken(PlayerStats.name));
    recordModel = moduleRef.get(getModelToken(PlayerStatRecord.name));
    settingsModel = moduleRef.get(getModelToken(XpSettings.name));
    await recordModel.syncIndexes();
  });

  afterAll(async () => {
    await moduleRef.get<Connection>(getConnectionToken()).close();
    await moduleRef.get<Connection>(getConnectionToken(OCI_CONNECTION)).close();
    await moduleRef.close();
  });

  beforeEach(async () => {
    await Promise.all([
      sessionModel.deleteMany({}),
      roomModel.deleteMany({}),
      userModel.collection.deleteMany({}),
      statsModel.deleteMany({}),
      recordModel.deleteMany({}),
      settingsModel.deleteMany({}),
    ]);
    await userModel.collection.insertMany(
      [ALICE, BOB, CAROL].map((id, i) => ({
        _id: new Types.ObjectId(id),
        email: `p${i}@example.test`,
        username: `p${i}`,
        usernameNormalized: `p${i}`,
        xp: 0,
      })),
    );
  });

  const xpOf = async (id: string) =>
    (await userModel.collection.findOne({ _id: new Types.ObjectId(id) }))
      ?.xp as number;

  /** A finished session as the live path stores it (gameResult on state). */
  const seedSession = async (opts: {
    players: string[];
    winners: string[];
    isDraw?: boolean;
    gameId?: string;
    processed?: boolean;
    roomParticipants?: string[];
    extraState?: Record<string, unknown>;
  }) => {
    const roomId = new Types.ObjectId();
    if (opts.roomParticipants) {
      await roomModel.collection.insertOne({
        _id: roomId,
        participants: opts.roomParticipants.map((userId) => ({
          userId,
          joinedAt: new Date(),
        })),
      });
    }
    const doc = await sessionModel.collection.insertOne({
      roomId: roomId.toString(),
      gameId: opts.gameId ?? GAME,
      engine: opts.gameId ?? GAME,
      status: 'completed',
      state: {
        playerOrder: opts.players,
        gameResult: {
          winnerIds: opts.winners,
          isDraw: opts.isDraw ?? opts.winners.length === 0,
        },
        ...opts.extraState,
      },
      ...(opts.processed ? { postMatchProcessedAt: new Date() } : {}),
      createdAt: new Date('2026-10-01T00:00:00Z'),
      updatedAt: new Date('2026-10-01T00:00:00Z'),
    });
    return doc.insertedId.toString();
  };

  it('dry run (default) reports but writes nothing', async () => {
    await seedSession({ players: [ALICE, BOB], winners: [ALICE] });

    const res = await service.backfill();

    expect(res.dryRun).toBe(true);
    expect(res.creditedSessions).toBe(1);
    expect(res.totalXp).toBe(140); // win 100 + loss 40 (defaults, PvP)
    expect(res.byGame[0]).toMatchObject({ gameId: GAME, sessions: 1, xp: 140 });
    expect(await xpOf(ALICE)).toBe(0);
    expect(await statsModel.countDocuments()).toBe(0);
    expect(
      await sessionModel.countDocuments({
        postMatchProcessedAt: { $exists: true },
      }),
    ).toBe(0);
  });

  it('real run credits XP + stats once; a re-run awards nothing', async () => {
    const id = await seedSession({ players: [ALICE, BOB], winners: [BOB] });

    const first = await service.backfill(false);
    expect(first.totalXp).toBe(140);
    expect(await xpOf(ALICE)).toBe(40);
    expect(await xpOf(BOB)).toBe(100);
    const bobStats = await statsModel.findOne({ userId: BOB, gameId: GAME });
    expect(bobStats).toMatchObject({ totalGames: 1, wins: 1, pvpWins: 1 });
    const session = await sessionModel.findById(id).lean();
    expect(session?.postMatchProcessedAt).toBeInstanceOf(Date);
    expect(session?.postMatchBackfilledAt).toBeInstanceOf(Date);

    const second = await service.backfill(false);
    expect(second.scannedSessions).toBe(0);
    expect(second.totalXp).toBe(0);
    expect(await xpOf(ALICE)).toBe(40);
    expect(await xpOf(BOB)).toBe(100);
    expect(await recordModel.countDocuments()).toBe(2);
  });

  it('skips sessions the live post-match path already processed', async () => {
    await seedSession({
      players: [ALICE, BOB],
      winners: [ALICE],
      processed: true,
    });
    const res = await service.backfill(false);
    expect(res.scannedSessions).toBe(0);
    expect(await xpOf(ALICE)).toBe(0);
  });

  it('pays bots/guests nothing and applies the bot coefficient', async () => {
    await seedSession({
      players: [ALICE, 'bot-123', 'anon_abcd-1234'],
      winners: [ALICE],
    });
    const res = await service.backfill(false);
    expect(res.perPlayer).toEqual([{ userId: ALICE, sessions: 1, xp: 20 }]);
    expect(await xpOf(ALICE)).toBe(20); // 100 * 0.2 bot coefficient
    expect(await recordModel.countDocuments()).toBe(1);
    expect(
      await statsModel.findOne({ userId: ALICE, gameId: GAME }),
    ).toMatchObject({ botGames: 1, botWins: 1, pvpGames: 0 });
  });

  it('detects bots that exist only in the state, not the room', async () => {
    await seedSession({
      players: [ALICE, 'bot-9'],
      winners: ['bot-9'],
      roomParticipants: [ALICE],
    });
    await service.backfill(false);
    expect(await xpOf(ALICE)).toBe(8); // 40 * 0.2
  });

  it('uses room participants when the room still exists (live parity)', async () => {
    // Carol left mid-game: still in state, no longer in the room.
    await seedSession({
      players: [ALICE, BOB, CAROL],
      winners: [ALICE],
      roomParticipants: [ALICE, BOB],
    });
    await service.backfill(false);
    expect(await xpOf(CAROL)).toBe(0);
    expect(await xpOf(BOB)).toBe(40);
  });

  it('skips sessions with no registered human players', async () => {
    await seedSession({ players: ['bot-1', 'bot-2'], winners: ['bot-1'] });
    await seedSession({ players: [GHOST, 'bot-2'], winners: [GHOST] });
    const res = await service.backfill(false);
    expect(res.skipped.no_registered_players).toBe(2);
    expect(res.creditedSessions).toBe(0);
  });

  it('awards draw XP to every human on a draw', async () => {
    await seedSession({ players: [ALICE, BOB], winners: [], isDraw: true });
    const res = await service.backfill(false);
    expect(res.byGame[0].draws).toBe(2);
    expect(await xpOf(ALICE)).toBe(60);
    expect(await xpOf(BOB)).toBe(60);
  });

  it('honours admin XP settings (per-game over global)', async () => {
    await settingsModel.create([
      { scope: 'global', winXp: 50, lossXp: 10, drawXp: 20 },
      { scope: GAME, winXp: 300 },
    ]);
    await seedSession({ players: [ALICE, BOB], winners: [ALICE] });
    await service.backfill(false);
    expect(await xpOf(ALICE)).toBe(300);
    expect(await xpOf(BOB)).toBe(10);
  });

  it('skips aborted, unfinished and result-less sessions', async () => {
    await seedSession({
      players: [ALICE, BOB],
      winners: [],
      extraState: {
        gameResult: { winnerIds: [], isDraw: false, aborted: true },
      },
    });
    await seedSession({
      players: [ALICE, BOB],
      winners: [],
      isDraw: false,
    });
    // Closed by the stale-session cron / completeSession: no result at all.
    await sessionModel.collection.insertOne({
      roomId: new Types.ObjectId().toString(),
      gameId: GAME,
      engine: GAME,
      status: 'completed',
      state: {},
    });
    await seedSession({
      players: [ALICE, BOB],
      winners: [ALICE],
      gameId: 'gone_v1',
    });

    const res = await service.backfill(false);
    expect(res.creditedSessions).toBe(1); // only the unknown-engine one w/ stored result
    expect(res.skipped.aborted).toBe(1);
    expect(res.skipped.no_result).toBe(1);
    expect(
      (res.skipped.not_finished ?? 0) + (res.skipped.unreadable_state ?? 0),
    ).toBe(1);
  });

  it('does not re-count results the web client already synced to PlayerStats', async () => {
    const id = await seedSession({ players: [ALICE, BOB], winners: [ALICE] });
    await recordModel.create({
      userId: ALICE,
      gameId: GAME,
      result: 'won',
      sessionId: id,
      timestamp: Date.now(),
    });

    const dry = await service.backfill(true);
    expect(dry.byGame[0]).toMatchObject({ alreadyInStats: 1, xp: 40 });

    const res = await service.backfill(false);
    expect(res.byGame[0]).toMatchObject({ alreadyInStats: 1, xp: 40 });
    // Alice's synced win is paid by the PlayerStats top-up phase, not here.
    expect(await xpOf(ALICE)).toBe(0);
    expect(await xpOf(BOB)).toBe(40);
    expect(await statsModel.countDocuments({ userId: ALICE })).toBe(0);
  });

  it('two concurrent real runs pay each session once', async () => {
    await seedSession({ players: [ALICE, BOB], winners: [ALICE] });
    await seedSession({ players: [ALICE, BOB], winners: [BOB] });
    await Promise.all([service.backfill(false), service.backfill(false)]);
    expect(await xpOf(ALICE)).toBe(140);
    expect(await xpOf(BOB)).toBe(140);
  });
});
