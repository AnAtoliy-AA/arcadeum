import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../auth/schemas/user.schema';
import { GameSession } from '../games/schemas/game-session.schema';
import { GameRoom } from '../games/schemas/game-room.schema';
import { PlayerStats } from '../games/schemas/player-stats.schema';
import { PlayerStatRecord } from '../games/schemas/player-stat-record.schema';
import { GameEngineRegistry } from '../games/engines/registry/game-engine.registry';
import { OCI_CONNECTION } from '../common/providers/mongo-connections.provider';
import { XpSettingsService } from './xp-settings.service';
import { xpForResult, type XpSettingsValues } from './lib/xp-level';
import {
  extractStatePlayerIds,
  isBotId,
  isHumanCandidate,
  resolveSessionResult,
  resultFor,
  statsIncrement,
  type MatchResult,
  type ResultEngine,
  type SessionSkipReason,
} from './lib/session-backfill';

const BATCH_SIZE = 200;

export type SessionBackfillSkipReason = SessionSkipReason | 'already_claimed';

export interface SessionBackfillGame {
  gameId: string;
  sessions: number;
  /** (player, session) results credited with XP by this backfill. */
  playerResults: number;
  /** (player, session) results already synced to PlayerStats by the web client. */
  alreadyInStats: number;
  wins: number;
  losses: number;
  draws: number;
  xp: number;
}

export interface SessionBackfillPlayer {
  userId: string;
  sessions: number;
  xp: number;
}

export interface SessionBackfillSummary {
  dryRun: boolean;
  scannedSessions: number;
  creditedSessions: number;
  playerResults: number;
  players: number;
  totalXp: number;
  /** (player, session) writes that threw; see server logs. */
  failures: number;
  oldestSession: string | null;
  newestSession: string | null;
  skipped: Partial<Record<SessionBackfillSkipReason, number>>;
  byGame: SessionBackfillGame[];
  perPlayer: SessionBackfillPlayer[];
}

interface LeanSession {
  _id: Types.ObjectId;
  roomId: string;
  gameId: string;
  state?: Record<string, unknown>;
  createdAt?: Date;
}

interface PlannedResult {
  userId: string;
  result: MatchResult;
  xp: number;
}

/**
 * Credits finished live games whose post-match step never ran (before
 * PR #1673 the pipeline was dead code). For every `completed` session
 * without `postMatchProcessedAt` that has a real result, each registered
 * human player gets the live-path XP (admin XP settings, bot coefficient)
 * and a PlayerStats entry. The session is claimed atomically with the same
 * marker the live path uses, so neither a re-run nor the live hook can pay
 * it twice. Results the web client already synced to PlayerStats are left
 * to the PlayerStats top-up so they are never paid twice either.
 */
@Injectable()
export class SessionXpBackfillService {
  private readonly logger = new Logger(SessionXpBackfillService.name);

  constructor(
    @InjectModel(GameSession.name, OCI_CONNECTION)
    private readonly sessionModel: Model<GameSession>,
    @InjectModel(GameRoom.name, OCI_CONNECTION)
    private readonly roomModel: Model<GameRoom>,
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
    @InjectModel(PlayerStats.name)
    private readonly statsModel: Model<PlayerStats>,
    @InjectModel(PlayerStatRecord.name)
    private readonly recordModel: Model<PlayerStatRecord>,
    private readonly engines: GameEngineRegistry,
    private readonly xpSettings: XpSettingsService,
  ) {}

  async backfill(dryRun = true): Promise<SessionBackfillSummary> {
    const summary: SessionBackfillSummary = {
      dryRun,
      scannedSessions: 0,
      creditedSessions: 0,
      playerResults: 0,
      players: 0,
      totalXp: 0,
      failures: 0,
      oldestSession: null,
      newestSession: null,
      skipped: {},
      byGame: [],
      perPlayer: [],
    };
    const games = new Map<string, SessionBackfillGame>();
    const players = new Map<string, SessionBackfillPlayer>();
    const settings = new Map<string, XpSettingsValues>();

    let lastId: Types.ObjectId | undefined;
    for (;;) {
      const filter: Record<string, unknown> = {
        status: 'completed',
        postMatchProcessedAt: { $exists: false },
      };
      if (lastId) filter._id = { $gt: lastId };
      const batch = await this.sessionModel
        .find(filter)
        .select('roomId gameId state createdAt')
        .sort({ _id: 1 })
        .limit(BATCH_SIZE)
        .lean<LeanSession[]>()
        .exec();
      if (batch.length === 0) break;
      lastId = batch[batch.length - 1]._id;
      summary.scannedSessions += batch.length;

      const ctx = await this.loadBatchContext(batch);
      for (const session of batch) {
        const sessionId = session._id.toString();
        const plan = await this.planSession(session, ctx, settings);
        if ('reason' in plan) {
          this.skip(summary, plan.reason);
          continue;
        }
        if (!dryRun && !(await this.claim(session._id))) {
          this.skip(summary, 'already_claimed');
          continue;
        }

        const game = this.gameEntry(games, session.gameId);
        game.sessions++;
        summary.creditedSessions++;
        this.trackDate(summary, session.createdAt);

        for (const p of plan.results) {
          try {
            const isNew = dryRun
              ? !ctx.syncedPairs.has(`${p.userId}:${sessionId}`)
              : await this.recordStats(p, session, plan.hasBots);
            if (!isNew) {
              game.alreadyInStats++;
              continue;
            }
            if (!dryRun && p.xp > 0) {
              await this.xpSettings.awardXp(p.userId, p.xp);
            }
          } catch (err) {
            this.logger.error(
              `Session backfill failed for ${p.userId} (session ${sessionId}): ${(err as Error).message}`,
            );
            summary.failures++;
            continue;
          }
          this.tally(game, players, p);
          summary.playerResults++;
          summary.totalXp += p.xp;
        }
      }
    }

    summary.byGame = [...games.values()].sort((a, b) => b.xp - a.xp);
    summary.perPlayer = [...players.values()].sort((a, b) => b.xp - a.xp);
    summary.players = summary.perPlayer.length;
    this.logger.log(
      `Session XP backfill${dryRun ? ' (dry run)' : ''}: ${summary.creditedSessions}/${summary.scannedSessions} sessions, ${summary.players} players, ${summary.totalXp} XP`,
    );
    return summary;
  }

  private async loadBatchContext(batch: LeanSession[]) {
    const roomIds = batch
      .map((s) => s.roomId)
      .filter((id) => Types.ObjectId.isValid(id));
    const rooms = await this.roomModel
      .find({ _id: { $in: roomIds } })
      .select('participants')
      .lean<
        Array<{ _id: Types.ObjectId; participants?: { userId: string }[] }>
      >()
      .exec();
    const roomParticipants = new Map(
      rooms.map((r) => [
        r._id.toString(),
        (r.participants ?? []).map((p) => p.userId),
      ]),
    );

    const candidates = new Set<string>();
    for (const s of batch) {
      const ids = [
        ...(roomParticipants.get(s.roomId) ?? []),
        ...extractStatePlayerIds(s.state ?? {}),
      ];
      ids.filter(isHumanCandidate).forEach((id) => candidates.add(id));
    }
    const users = await this.userModel
      .find({ _id: { $in: [...candidates] } })
      .select('_id')
      .lean<Array<{ _id: Types.ObjectId }>>()
      .exec();
    const registered = new Set(users.map((u) => u._id.toString()));

    const records = await this.recordModel
      .find({ sessionId: { $in: batch.map((s) => s._id.toString()) } })
      .select('userId sessionId')
      .lean<Array<{ userId: string; sessionId: string }>>()
      .exec();
    const syncedPairs = new Set(
      records.map((r) => `${r.userId}:${r.sessionId}`),
    );
    return { roomParticipants, registered, syncedPairs };
  }

  private async planSession(
    session: LeanSession,
    ctx: Awaited<ReturnType<SessionXpBackfillService['loadBatchContext']>>,
    settingsCache: Map<string, XpSettingsValues>,
  ): Promise<
    | { reason: SessionSkipReason }
    | { results: PlannedResult[]; hasBots: boolean }
  > {
    const state = session.state ?? {};
    const engine: ResultEngine | null = this.engines.hasEngine(session.gameId)
      ? this.engines.getEngine(session.gameId)
      : null;
    const resolved = resolveSessionResult(state, engine);
    if (!resolved.ok) return { reason: resolved.reason };

    // Humans: room participants when the room still exists (same source as
    // the live path), else the players recorded in the engine state.
    const roomIds = ctx.roomParticipants.get(session.roomId);
    const stateIds = extractStatePlayerIds(state);
    const participants = roomIds && roomIds.length > 0 ? roomIds : stateIds;
    if (participants.length === 0) return { reason: 'no_players' };
    // Bots: either source (some games add bots to the state only).
    const hasBots = [...participants, ...stateIds].some(isBotId);

    const humans = [...new Set(participants)].filter(
      (id) => isHumanCandidate(id) && ctx.registered.has(id),
    );
    if (humans.length === 0) return { reason: 'no_registered_players' };

    let settings = settingsCache.get(session.gameId);
    if (!settings) {
      settings = await this.xpSettings.getSettings(session.gameId);
      settingsCache.set(session.gameId, settings);
    }
    const results = humans.map((userId) => {
      const result = resultFor(userId, resolved.winners);
      return {
        userId,
        result,
        xp: xpForResult(result, settings, false, hasBots),
      };
    });
    return { results, hasBots };
  }

  /** Same atomic marker as the live path's claimPostMatchProcessing. */
  private async claim(id: Types.ObjectId): Promise<boolean> {
    const now = new Date();
    const res = await this.sessionModel
      .updateOne(
        {
          _id: id,
          status: 'completed',
          postMatchProcessedAt: { $exists: false },
        },
        { $set: { postMatchProcessedAt: now, postMatchBackfilledAt: now } },
      )
      .exec();
    return res.modifiedCount === 1;
  }

  /**
   * Insert the per-session stat record; only when it is new (the client did
   * not sync it already) bump the aggregate PlayerStats. Returns isNew.
   */
  private async recordStats(
    p: PlannedResult,
    session: LeanSession,
    hasBots: boolean,
  ): Promise<boolean> {
    const sessionId = session._id.toString();
    const res = await this.recordModel
      .updateOne(
        { userId: { $eq: p.userId }, sessionId: { $eq: sessionId } },
        {
          $setOnInsert: {
            userId: p.userId,
            gameId: session.gameId,
            result: p.result,
            sessionId,
            timestamp: (session.createdAt ?? new Date()).getTime(),
            hasBots,
          },
        },
        { upsert: true },
      )
      .exec();
    if (res.upsertedCount !== 1) return false;
    await this.statsModel
      .updateOne(
        { userId: { $eq: p.userId }, gameId: { $eq: session.gameId } },
        { $inc: statsIncrement(p.result, hasBots) },
        { upsert: true },
      )
      .exec();
    return true;
  }

  private skip(
    summary: SessionBackfillSummary,
    reason: SessionBackfillSkipReason,
  ): void {
    summary.skipped[reason] = (summary.skipped[reason] ?? 0) + 1;
  }

  private trackDate(summary: SessionBackfillSummary, date?: Date): void {
    if (!date) return;
    const iso = new Date(date).toISOString();
    if (!summary.oldestSession || iso < summary.oldestSession) {
      summary.oldestSession = iso;
    }
    if (!summary.newestSession || iso > summary.newestSession) {
      summary.newestSession = iso;
    }
  }

  private gameEntry(
    games: Map<string, SessionBackfillGame>,
    gameId: string,
  ): SessionBackfillGame {
    let entry = games.get(gameId);
    if (!entry) {
      entry = {
        gameId,
        sessions: 0,
        playerResults: 0,
        alreadyInStats: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        xp: 0,
      };
      games.set(gameId, entry);
    }
    return entry;
  }

  private tally(
    game: SessionBackfillGame,
    players: Map<string, SessionBackfillPlayer>,
    p: PlannedResult,
  ): void {
    game.playerResults++;
    game.xp += p.xp;
    if (p.result === 'won') game.wins++;
    else if (p.result === 'lost') game.losses++;
    else game.draws++;
    const player = players.get(p.userId) ?? {
      userId: p.userId,
      sessions: 0,
      xp: 0,
    };
    player.sessions++;
    player.xp += p.xp;
    players.set(p.userId, player);
  }
}
