import { Injectable, Logger, Optional } from '@nestjs/common';
import { AgePolicyService } from '../age-policy';
import { PRIVATE_PLAYER_NAME } from '../age-policy/lib/public-identity';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type PipelineStage } from 'mongoose';
import { SoloScore } from './schemas/solo-score.schema';
import { User } from '../auth/schemas/user.schema';
import { OCI_CONNECTION } from '../common/providers/mongo-connections.provider';
import { SoloRatingService } from './solo-rating.service';
import { XpSettingsService } from '../xp/xp-settings.service';
import {
  SOLO_MAX_XP_SESSIONS_PER_DAY,
  SOLO_MAX_XP_SESSIONS_PER_GAME_DAY,
  isPlausibleSoloRecord,
  startOfUtcDay,
} from './solo-score-plausibility';

interface SyncSoloScoreRecord {
  gameId: string;
  difficulty: string;
  score: number;
  moves: number;
  durationMs: number;
  result: 'won' | 'lost' | 'draw';
  sessionId: string;
  timestamp: number;
  usedUndo?: boolean;
}

@Injectable()
export class SoloScoresService {
  private readonly logger = new Logger(SoloScoresService.name);

  constructor(
    @InjectModel(SoloScore.name, OCI_CONNECTION)
    private readonly soloScoreModel: Model<SoloScore>,
    @InjectModel(User.name, OCI_CONNECTION)
    private readonly userModel: Model<User>,
    private readonly soloRatingService: SoloRatingService,
    private readonly xpSettings: XpSettingsService,
    @Optional() private readonly agePolicy?: AgePolicyService,
  ) {}

  async getLeaderboard(
    gameId: string,
    difficulty: string,
    sortBy: 'score' | 'durationMs' = 'score',
    order: 'asc' | 'desc' = 'desc',
    limit = 20,
    offset = 0,
    usedUndo?: boolean,
  ): Promise<{
    entries: Array<{
      rank: number;
      playerId: string;
      username: string;
      displayName: string | null;
      score: number;
      moves: number;
      durationMs: number;
      equippedAvatarId: string | null;
      equippedBadgeId: string | null;
      equippedNameColorId: string | null;
      equippedFrameId: string | null;
    }>;
    total: number;
  }> {
    const sortDirection = order === 'asc' ? 1 : -1;
    const byDuration = sortBy === 'durationMs';
    // Rank by the requested metric, use the other one only as a tiebreaker in
    // its "better" direction (higher score, faster time).
    const recordSort: Record<string, 1 | -1> = byDuration
      ? { durationMs: sortDirection, score: -1 }
      : { score: sortDirection, durationMs: 1 };
    const rankingSort: Record<string, 1 | -1> = byDuration
      ? { bestDurationMs: sortDirection, bestScore: -1 }
      : { bestScore: sortDirection, bestDurationMs: 1 };

    const matchStage: Record<string, unknown> = {
      gameId,
      difficulty,
      result: 'won',
    };
    if (usedUndo !== undefined) {
      matchStage.usedUndo = usedUndo;
    }

    const pipeline: PipelineStage[] = [
      {
        $match: matchStage,
      },
      {
        $sort: recordSort,
      },
      {
        $group: {
          _id: '$userId',
          bestScore: { $first: '$score' },
          bestMoves: { $first: '$moves' },
          bestDurationMs: { $first: '$durationMs' },
          totalGames: { $sum: 1 },
        },
      },
      {
        $sort: rankingSort,
      },
      {
        $facet: {
          entries: [
            { $skip: offset },
            { $limit: limit },
            {
              $project: {
                _id: 0,
                playerId: '$_id',
                score: '$bestScore',
                moves: '$bestMoves',
                durationMs: '$bestDurationMs',
                totalGames: 1,
              },
            },
          ],
          total: [{ $count: 'count' }],
        },
      },
    ];

    const [result] = await this.soloScoreModel
      .aggregate<{
        entries: Array<{
          playerId: string;
          score: number;
          moves: number;
          durationMs: number;
          totalGames: number;
        }>;
        total: Array<{ count: number }>;
      }>(pipeline)
      .exec();

    const rawEntries = result?.entries ?? [];
    const totalCount = result?.total?.[0]?.count ?? 0;

    const userIds = rawEntries.map((e) => e.playerId);
    const users =
      userIds.length > 0
        ? await this.userModel
            .find({ _id: { $in: userIds } })
            .select(
              '_id username displayName role equippedAvatarId equippedBadgeId equippedNameColorId equippedFrameId',
            )
            .lean<
              Array<{
                _id: unknown;
                username?: string;
                displayName?: string;
                role?: string;
                equippedAvatarId?: string;
                equippedBadgeId?: string;
                equippedNameColorId?: string;
                equippedFrameId?: string;
              }>
            >()
            .exec()
        : [];

    const userMap = new Map(users.map((u) => [String(u._id), u]));
    const hidden = this.agePolicy
      ? await this.agePolicy.filterHidden(userIds)
      : new Set<string>();

    const entries = rawEntries.map((e, i) => {
      const user = hidden.has(e.playerId) ? undefined : userMap.get(e.playerId);
      return {
        ...(hidden.has(e.playerId)
          ? { username: PRIVATE_PLAYER_NAME, isPrivate: true }
          : {}),
        rank: offset + i + 1,
        playerId: e.playerId,
        username: user?.username ?? 'Unknown',
        displayName: user?.displayName ?? null,
        role: user?.role ?? null,
        score: e.score,
        moves: e.moves,
        durationMs: e.durationMs,
        totalGames: e.totalGames,
        equippedAvatarId: user?.equippedAvatarId ?? null,
        equippedBadgeId: user?.equippedBadgeId ?? null,
        equippedNameColorId: user?.equippedNameColorId ?? null,
        equippedFrameId: user?.equippedFrameId ?? null,
      };
    });

    return {
      entries,
      total: totalCount,
    };
  }

  async getPersonalBests(
    userId: string,
    gameId?: string,
  ): Promise<
    Array<{
      gameId: string;
      difficulty: string;
      bestScore: number;
      bestMoves: number;
      bestDurationMs: number;
      totalGames: number;
      wins: number;
    }>
  > {
    const match: Record<string, unknown> = { userId };
    if (gameId) match.gameId = gameId;

    const pipeline: PipelineStage[] = [
      { $match: match },
      {
        $group: {
          _id: { gameId: '$gameId', difficulty: '$difficulty' },
          bestScore: { $max: '$score' },
          bestMoves: {
            $min: { $cond: [{ $eq: ['$result', 'won'] }, '$moves', Infinity] },
          },
          bestDurationMs: {
            $min: {
              $cond: [{ $eq: ['$result', 'won'] }, '$durationMs', Infinity],
            },
          },
          totalGames: { $sum: 1 },
          wins: { $sum: { $cond: [{ $eq: ['$result', 'won'] }, 1, 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          gameId: '$_id.gameId',
          difficulty: '$_id.difficulty',
          bestScore: 1,
          bestMoves: {
            $cond: [{ $eq: ['$bestMoves', Infinity] }, 0, '$bestMoves'],
          },
          bestDurationMs: {
            $cond: [
              { $eq: ['$bestDurationMs', Infinity] },
              0,
              '$bestDurationMs',
            ],
          },
          totalGames: 1,
          wins: 1,
        },
      },
      { $sort: { gameId: 1, difficulty: 1 } },
    ];

    interface PersonalBest {
      gameId: string;
      difficulty: string;
      bestScore: number;
      bestMoves: number;
      bestDurationMs: number;
      totalGames: number;
      wins: number;
    }

    return this.soloScoreModel.aggregate<PersonalBest>(pipeline).exec();
  }

  async syncScores(
    userId: string,
    records: SyncSoloScoreRecord[],
  ): Promise<{ synced: number; duplicates: number; rejected?: number }> {
    if (records.length === 0) return { synced: 0, duplicates: 0 };

    // De-duplicate sessionIds inside the batch (the DB check below cannot
    // see them yet) and drop results no real game could have produced.
    const seen = new Set<string>();
    const unique: SyncSoloScoreRecord[] = [];
    let rejected = 0;
    let batchDuplicates = 0;
    for (const r of records) {
      const key = `${r.gameId}|${r.difficulty}|${r.sessionId}`;
      if (seen.has(key)) {
        batchDuplicates++;
        continue;
      }
      seen.add(key);
      if (!isPlausibleSoloRecord(r)) {
        rejected++;
        continue;
      }
      unique.push(r);
    }
    if (rejected > 0) {
      this.logger.warn(`Rejected ${rejected} implausible solo records`);
    }
    if (unique.length === 0) {
      return { synced: 0, duplicates: batchDuplicates, rejected };
    }
    const result = await this.persistScores(userId, unique);
    return {
      synced: result.synced,
      duplicates: result.duplicates + batchDuplicates,
      ...(rejected > 0 ? { rejected } : {}),
    };
  }

  private async persistScores(
    userId: string,
    records: SyncSoloScoreRecord[],
  ): Promise<{ synced: number; duplicates: number }> {
    const sessionIds = records.map((r) => r.sessionId);
    const existing = await this.soloScoreModel
      .find({
        userId,
        sessionId: { $in: sessionIds },
      })
      .select('sessionId')
      .lean<{ sessionId: string }[]>()
      .exec();
    const existingSet = new Set(existing.map((e) => e.sessionId));

    const newRecords = records.filter((r) => !existingSet.has(r.sessionId));
    const duplicates = records.length - newRecords.length;

    if (newRecords.length === 0) return { synced: 0, duplicates };

    const ops = newRecords.map((r) => ({
      updateOne: {
        filter: {
          userId,
          gameId: r.gameId,
          difficulty: r.difficulty,
          sessionId: r.sessionId,
        },
        update: {
          $set: {
            score: r.score,
            moves: r.moves,
            durationMs: r.durationMs,
            result: r.result,
            timestamp: r.timestamp,
            usedUndo: r.usedUndo ?? false,
          },
        },
        upsert: true,
      },
    }));

    try {
      await this.soloScoreModel.bulkWrite(ops, { ordered: false });

      // Update solo rating for each completed game
      for (const r of newRecords) {
        if (r.result === 'won' || r.result === 'lost') {
          try {
            await this.soloRatingService.recordResult({
              userId,
              difficulty: r.difficulty,
              won: r.result === 'won',
              usedUndo: r.usedUndo ?? false,
            });
          } catch (err) {
            this.logger.warn(
              `Failed to update solo rating for ${userId}: ${(err as Error).message}`,
            );
          }
        }
      }

      // Award XP for solo games (0.1 coefficient by default, 0 if undo was used)
      const budget = await this.xpSessionBudget(userId, newRecords);
      for (const r of newRecords) {
        if (r.usedUndo) continue;
        const left = budget.get(r.gameId) ?? 0;
        if (left <= 0 || budget.get('*')! <= 0) continue;
        budget.set(r.gameId, left - 1);
        budget.set('*', budget.get('*')! - 1);
        try {
          const amount = await this.xpSettings.getXpReward(
            r.gameId,
            r.result === 'won' ? 'won' : r.result === 'draw' ? 'draw' : 'lost',
            true,
            false,
          );
          if (amount > 0) {
            await this.xpSettings.awardXp(userId, amount);
          }
        } catch (err) {
          this.logger.warn(
            `Failed to award solo XP for ${userId}: ${(err as Error).message}`,
          );
        }
      }

      return { synced: newRecords.length, duplicates };
    } catch (err) {
      if ((err as { code?: number }).code === 11000) {
        return { synced: 0, duplicates: records.length };
      }
      this.logger.warn(
        `Failed to sync solo scores for ${userId}: ${(err as Error).message}`,
      );
      return { synced: 0, duplicates };
    }
  }

  /**
   * Remaining XP-awarding sessions today per game ('*' = all games), based
   * on rows stored before this batch. Caps XP farming per user per day.
   */
  private async xpSessionBudget(
    userId: string,
    batch: SyncSoloScoreRecord[],
  ): Promise<Map<string, number>> {
    const since = new Date(startOfUtcDay());
    const gameIds = [...new Set(batch.map((r) => r.gameId))];
    const rows = await this.soloScoreModel
      .aggregate<{ _id: string; n: number }>([
        { $match: { userId, createdAt: { $gte: since } } },
        { $group: { _id: '$gameId', n: { $sum: 1 } } },
      ])
      .exec();
    const used = new Map(rows.map((x) => [x._id, x.n]));
    // The batch itself was already written, so subtract it from usage.
    const inBatch = new Map<string, number>();
    for (const r of batch)
      inBatch.set(r.gameId, (inBatch.get(r.gameId) ?? 0) + 1);
    let total = 0;
    for (const [g, n] of used) total += Math.max(0, n - (inBatch.get(g) ?? 0));
    const budget = new Map<string, number>();
    for (const g of gameIds) {
      const before = Math.max(0, (used.get(g) ?? 0) - (inBatch.get(g) ?? 0));
      budget.set(g, Math.max(0, SOLO_MAX_XP_SESSIONS_PER_GAME_DAY - before));
    }
    budget.set('*', Math.max(0, SOLO_MAX_XP_SESSIONS_PER_DAY - total));
    return budget;
  }

  async getRecentGames(
    userId: string,
    gameId?: string,
    difficulty?: string,
    limit = 20,
  ): Promise<
    Array<{
      gameId: string;
      difficulty: string;
      score: number;
      moves: number;
      durationMs: number;
      result: 'won' | 'lost';
      timestamp: number;
    }>
  > {
    const match: Record<string, unknown> = { userId };
    if (gameId) match.gameId = gameId;
    if (difficulty) match.difficulty = difficulty;

    interface RecentGame {
      gameId: string;
      difficulty: string;
      score: number;
      moves: number;
      durationMs: number;
      result: 'won' | 'lost';
      timestamp: number;
    }

    return this.soloScoreModel
      .find(match)
      .sort({ timestamp: -1 })
      .limit(limit)
      .select(' gameId difficulty score moves durationMs result timestamp -_id')
      .lean<RecentGame[]>()
      .exec();
  }
}
