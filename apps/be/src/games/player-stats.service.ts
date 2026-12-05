import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type PipelineStage } from 'mongoose';
import { PlayerStats } from './schemas/player-stats.schema';
import { PlayerStatRecord } from './schemas/player-stat-record.schema';
import { validateGameId } from './game-validation.util';
import {
  executeHeadToHead,
  executePlayerStats,
  executeTrends,
} from './player-stats-trends.util';
import {
  isBotId,
  resultFor,
  statsIncrement,
  type MatchResult,
} from '../xp/lib/session-backfill';

interface StatRecordInput {
  userId: string;
  gameId: string;
  result: MatchResult;
  sessionId: string;
  timestamp: number;
  hasBots: boolean;
}

interface SyncRecord {
  gameId: string;
  result: 'won' | 'lost' | 'draw';
  timestamp: number;
  sessionId: string;
  hasBots?: boolean;
}

@Injectable()
export class PlayerStatsService {
  private readonly logger = new Logger(PlayerStatsService.name);

  constructor(
    @InjectModel(PlayerStats.name)
    private readonly statsModel: Model<PlayerStats>,
    @InjectModel(PlayerStatRecord.name)
    private readonly recordModel: Model<PlayerStatRecord>,
  ) {}

  private sanitizeGameIdFilter(
    gameId: string | undefined,
  ): Record<string, unknown> | undefined {
    if (!gameId || typeof gameId !== 'string') return undefined;
    validateGameId(gameId);
    return { $eq: gameId };
  }

  /**
   * Record a finished live game. With a `sessionId` the write is idempotent
   * per (userId, sessionId): the per-session record is inserted first and
   * the aggregate PlayerStats only moves for records that are new, so a
   * result the web client already synced (POST /games/stats) or a retried
   * post-match never counts twice.
   */
  async recordGameResult(
    playerIds: string[],
    gameId: string,
    winners: string[],
    hasBots = false,
    sessionId?: string,
  ): Promise<void> {
    const humanIds = [...new Set(playerIds)].filter(
      (id) => !id.startsWith('anon_') && !isBotId(id),
    );
    if (humanIds.length === 0) return;
    const results = humanIds.map((userId) => ({
      userId,
      result: resultFor(userId, winners),
    }));

    let fresh = results;
    if (sessionId) {
      const timestamp = Date.now();
      fresh = await this.insertNewRecords(
        results.map((r) => ({
          ...r,
          gameId,
          sessionId,
          timestamp,
          hasBots,
        })),
      );
    }
    await this.incrementStats(
      fresh.map((r) => ({
        userId: r.userId,
        gameId,
        result: r.result,
        hasBots,
      })),
    );
  }

  /**
   * Upsert per-session records with `$setOnInsert` and return only the ones
   * this call created. Existing records (client sync, earlier run) are left
   * untouched and excluded.
   */
  private async insertNewRecords<T extends StatRecordInput>(
    records: T[],
  ): Promise<T[]> {
    if (records.length === 0) return [];
    try {
      const res = await this.recordModel.bulkWrite(
        records.map((r) => ({
          updateOne: {
            filter: {
              userId: { $eq: r.userId },
              sessionId: { $eq: r.sessionId },
            },
            update: {
              $setOnInsert: {
                userId: r.userId,
                gameId: r.gameId,
                result: r.result,
                sessionId: r.sessionId,
                timestamp: r.timestamp,
                hasBots: r.hasBots,
              },
            },
            upsert: true,
          },
        })),
        { ordered: false },
      );
      const inserted = new Set(
        Object.keys(res.upsertedIds ?? {}).map((k) => Number(k)),
      );
      return records.filter((_, i) => inserted.has(i));
    } catch (err) {
      // A concurrent insert of the same (userId, sessionId) loses the
      // unique-index race: the other writer owns that increment.
      const partial = (err as { result?: { upsertedIds?: object } }).result
        ?.upsertedIds;
      if ((err as { code?: number }).code === 11000 && partial) {
        const inserted = new Set(Object.keys(partial).map((k) => Number(k)));
        return records.filter((_, i) => inserted.has(i));
      }
      this.logger.warn(
        `Failed to record player stat records: ${(err as Error).message}`,
      );
      return [];
    }
  }

  private async incrementStats(
    rows: Array<{
      userId: string;
      gameId: string;
      result: MatchResult;
      hasBots: boolean;
    }>,
  ): Promise<void> {
    if (rows.length === 0) return;
    try {
      await this.statsModel.bulkWrite(
        rows.map((r) => ({
          updateOne: {
            filter: { userId: { $eq: r.userId }, gameId: { $eq: r.gameId } },
            update: { $inc: statsIncrement(r.result, r.hasBots) },
            upsert: true,
          },
        })),
        { ordered: false },
      );
    } catch (err) {
      this.logger.warn(`Failed to record stats: ${(err as Error).message}`);
    }
  }

  async getPlayerStats(userId: string) {
    return executePlayerStats(this.statsModel, this.recordModel, userId);
  }

  async getLeaderboard(
    limit: number,
    offset: number,
    gameId?: string,
    opponentType: 'all' | 'pvp' | 'bot' = 'all',
  ): Promise<{
    entries: Array<{
      playerId: string;
      totalGames: number;
      wins: number;
      winRate: number;
      losses: number;
    }>;
    total: number;
  }> {
    const match: Record<string, unknown> = {};
    if (gameId) match.gameId = gameId;

    const isPvp = opponentType === 'pvp';
    const isBot = opponentType === 'bot';

    const gamesExpr = isPvp
      ? {
          $cond: [
            { $gt: ['$pvpGames', 0] },
            '$pvpGames',
            { $cond: [{ $eq: ['$botGames', 0] }, '$totalGames', 0] },
          ],
        }
      : isBot
        ? '$botGames'
        : '$totalGames';

    const winsExpr = isPvp
      ? {
          $cond: [
            { $gt: ['$pvpWins', 0] },
            '$pvpWins',
            { $cond: [{ $eq: ['$botGames', 0] }, '$wins', 0] },
          ],
        }
      : isBot
        ? '$botWins'
        : '$wins';

    const lossesExpr = isPvp
      ? {
          $cond: [
            { $gt: ['$pvpLosses', 0] },
            '$pvpLosses',
            { $cond: [{ $eq: ['$botGames', 0] }, '$losses', 0] },
          ],
        }
      : isBot
        ? '$botLosses'
        : '$losses';

    const pipeline: PipelineStage[] = [
      ...(Object.keys(match).length > 0 ? [{ $match: match }] : []),
      {
        $group: {
          _id: '$userId',
          totalGames: { $sum: gamesExpr },
          wins: { $sum: winsExpr },
          losses: { $sum: lossesExpr },
          elo: { $max: '$elo' },
        },
      },
      ...(opponentType !== 'all'
        ? [{ $match: { totalGames: { $gt: 0 } } }]
        : []),
      {
        $addFields: {
          winRate: {
            $cond: {
              if: { $gt: ['$totalGames', 0] },
              then: {
                $multiply: [{ $divide: ['$wins', '$totalGames'] }, 100],
              },
              else: 0,
            },
          },
          elo: { $ifNull: ['$elo', 1200] },
        },
      },
      { $sort: gameId ? { elo: -1, wins: -1 } : { wins: -1, winRate: -1 } },
      {
        $facet: {
          entries: [
            { $skip: offset },
            { $limit: limit },
            {
              $project: {
                _id: 0,
                playerId: '$_id',
                totalGames: 1,
                wins: 1,
                losses: 1,
                winRate: 1,
                elo: 1,
              },
            },
          ],
          total: [{ $count: 'count' }],
        },
      },
    ];

    const [result] = await this.statsModel
      .aggregate<{
        entries: Array<{
          playerId: string;
          totalGames: number;
          wins: number;
          winRate: number;
          losses: number;
          elo: number;
        }>;
        total: Array<{ count: number }>;
      }>(pipeline)
      .exec();

    return {
      entries: result.entries.map((e) => ({
        ...e,
        winRate: Math.round(e.winRate * 100) / 100,
      })),
      total: result.total[0]?.count ?? 0,
    };
  }

  async getRecentForms(
    userIds: string[],
    gameId?: string,
  ): Promise<
    Map<string, { recentForm: Array<'W' | 'L' | 'D'>; currentStreak: number }>
  > {
    const map = new Map<
      string,
      { recentForm: Array<'W' | 'L' | 'D'>; currentStreak: number }
    >();
    if (userIds.length === 0) return map;

    const match: Record<string, unknown> = { userId: { $in: userIds } };
    if (gameId) {
      const sanitized = this.sanitizeGameIdFilter(gameId);
      if (sanitized) match.gameId = sanitized;
    }

    const records = await this.recordModel
      .find(match)
      .sort({ timestamp: -1 })
      .limit(userIds.length * 15)
      .lean<Array<{ userId: string; result: string }>>()
      .exec();

    const byUser = new Map<string, Array<'W' | 'L' | 'D'>>();
    for (const rec of records) {
      const list = byUser.get(rec.userId) ?? [];
      if (list.length < 12) {
        const res: 'W' | 'L' | 'D' =
          rec.result === 'won' ? 'W' : rec.result === 'draw' ? 'D' : 'L';
        list.push(res);
        byUser.set(rec.userId, list);
      }
    }

    for (const userId of userIds) {
      const form = byUser.get(userId) ?? [];
      let streak = 0;
      for (const r of form) {
        if (r === 'W') streak++;
        else break;
      }
      map.set(userId, { recentForm: form, currentStreak: streak });
    }

    return map;
  }

  async getHeadToHead(
    userId1: string,
    userId2: string,
    gameId?: string,
  ): Promise<{
    player1: { wins: number; losses: number; draws: number };
    player2: { wins: number; losses: number; draws: number };
    totalGames: number;
  }> {
    return executeHeadToHead(
      this.recordModel,
      userId1,
      userId2,
      this.sanitizeGameIdFilter(gameId),
    );
  }

  async getTrends(
    userId: string,
    gameId?: string,
    limit = 10,
  ): Promise<{
    records: Array<{
      result: 'won' | 'lost' | 'draw';
      timestamp: number;
      sessionId: string;
    }>;
    winRate: number;
    currentStreak: number;
    currentStreakType: 'won' | 'lost' | null;
  }> {
    return executeTrends(
      this.recordModel,
      userId,
      this.sanitizeGameIdFilter(gameId),
      limit,
    );
  }

  /**
   * Client sync (POST /games/stats). Same idempotent write as the live path:
   * records the server already holds for (userId, sessionId), including
   * ones written by post-match, are reported as duplicates and never bump
   * the aggregate again.
   */
  async syncRecords(
    userId: string,
    records: SyncRecord[],
  ): Promise<{ synced: number; duplicates: number }> {
    if (records.length === 0) return { synced: 0, duplicates: 0 };
    const unique = [...new Map(records.map((r) => [r.sessionId, r])).values()];
    const inserted = await this.insertNewRecords(
      unique.map((r) => ({
        userId,
        gameId: r.gameId,
        result: r.result,
        sessionId: r.sessionId,
        timestamp: r.timestamp,
        hasBots: r.hasBots ?? false,
      })),
    );
    await this.incrementStats(
      inserted.map((r) => ({
        userId,
        gameId: r.gameId,
        result: r.result,
        hasBots: r.hasBots,
      })),
    );
    return {
      synced: inserted.length,
      duplicates: records.length - inserted.length,
    };
  }
}
