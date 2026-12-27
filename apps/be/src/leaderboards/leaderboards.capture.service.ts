import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  forwardRef,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  LeaderboardEntry,
  GAME_MODE_VALUES,
  type GameMode,
} from './schemas/leaderboard-entry.schema';
import { LeaderboardsGateway } from './leaderboards.gateway';
import { LeaderboardsCacheService } from './leaderboards.cache';
import { GameHistoryStatsService } from '../games/history/game-history-stats.service';

const DEFAULT_INTERVAL_MS = 60_000;
const MAX_BACKOFF_MS = 300_000;

export type CaptureResult = {
  mode: GameMode;
  season: string;
  updated: number;
};

@Injectable()
export class LeaderboardsCaptureService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(LeaderboardsCaptureService.name);
  private timer: NodeJS.Timeout | null = null;
  private consecutiveFailures = 0;

  constructor(
    @InjectModel(LeaderboardEntry.name)
    private readonly entryModel: Model<LeaderboardEntry>,
    @Inject(forwardRef(() => LeaderboardsGateway))
    private readonly gateway: LeaderboardsGateway,
    private readonly cache: LeaderboardsCacheService,
    private readonly historyStats: GameHistoryStatsService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit(): void {
    if (this.config.get<string>('LEADERBOARDS_CAPTURE_DISABLED') === 'true') {
      this.logger.log(
        'Capture loop disabled via LEADERBOARDS_CAPTURE_DISABLED.',
      );
      return;
    }
    if (this.config.get<string>('NODE_ENV') === 'test') return;
    if (this.config.get<string>('E2E') === 'true') {
      this.logger.log('Capture loop disabled in e2e (E2E=true).');
      return;
    }
    const baseInterval = readIntervalMs(
      this.config.get<string>('LEADERBOARDS_CAPTURE_INTERVAL_MS'),
    );
    this.logger.log(`Capture loop scheduled every ${baseInterval}ms.`);
    this.scheduleNext(baseInterval);
  }

  onModuleDestroy(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private scheduleNext(baseInterval: number): void {
    const backoffMs =
      this.consecutiveFailures > 0
        ? Math.min(baseInterval * 2 ** this.consecutiveFailures, MAX_BACKOFF_MS)
        : baseInterval;
    this.timer = setTimeout(() => {
      this.captureAll()
        .then(() => {
          this.consecutiveFailures = 0;
        })
        .catch((err: unknown) => {
          this.consecutiveFailures++;
          this.logger.error(
            `Capture failed (attempt ${this.consecutiveFailures}): ${err instanceof Error ? err.message : String(err)}`,
          );
        })
        .finally(() => {
          this.scheduleNext(baseInterval);
        });
    }, backoffMs);
    if (typeof this.timer.unref === 'function') this.timer.unref();
  }

  /**
   * Snapshot the current leaderboard for every mode in the active season.
   * For each entry: prevRank ← previously cached rank; rank ← rating-desc index.
   */
  async captureAll(): Promise<CaptureResult[]> {
    const season = currentSeason();
    const results = await Promise.all(
      GAME_MODE_VALUES.map((mode) => this.capture(mode, season)),
    );
    this.cache.invalidateAll();
    this.historyStats.invalidateLeaderboardCache();
    this.gateway.emitCaptured(results);
    return results;
  }

  async capture(mode: GameMode, season: string): Promise<CaptureResult> {
    const entries = await this.entryModel
      .find({ mode, season })
      .sort({ rating: -1, _id: 1 })
      .select({ _id: 1, rank: 1 })
      .lean()
      .exec();

    if (entries.length === 0) {
      return { mode, season, updated: 0 };
    }

    const ops = entries.map((entry, idx) => {
      const newRank = idx + 1;
      const prevRank = typeof entry.rank === 'number' ? entry.rank : newRank;
      return {
        updateOne: {
          filter: { _id: entry._id },
          update: { $set: { rank: newRank, prevRank } },
        },
      };
    });

    await this.entryModel.bulkWrite(ops);
    this.logger.debug(
      `Captured ${ops.length} ranks for mode=${mode} season=${season}.`,
    );
    return { mode, season, updated: ops.length };
  }
}

function readIntervalMs(raw: string | undefined): number {
  if (!raw) return DEFAULT_INTERVAL_MS;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 5_000
    ? parsed
    : DEFAULT_INTERVAL_MS;
}

function currentSeason(now: Date = new Date()): string {
  const y = now.getUTCFullYear();
  const q = Math.floor(now.getUTCMonth() / 3) + 1;
  return `${y}Q${q}`;
}
