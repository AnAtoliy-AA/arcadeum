import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import type Redis from 'ioredis';

export const ERASURE_REDIS = 'ERASURE_REDIS';

/** Prefixes owned by infrastructure that must never be touched by a sweep. */
const PROTECTED_PREFIXES = ['bull:', 'socket.io', '{bull'];
const SCAN_COUNT = 500;
const DELETE_BATCH = 200;

/** Key shapes that hold the user in a sorted set (member = user id). */
const USER_ZSET_PATTERNS = ['leaderboard:*', 'chess:matchmaking:*'] as const;
const PRESENCE_KEY = 'arcadeum:online:users';
const MATCHMAKING_QUEUE_PATTERN = 'mm:queue:*';
const LOCKOUT_KEYS = ['lockout:count:', 'lockout:until:'] as const;

export type RedisErasureSummary = Record<string, number>;

/**
 * Removes a deleted user from Redis: leaderboard and matchmaking sorted sets,
 * presence, queue entries (which hold the IP address), login lockout counters
 * (keyed by email) and any other key that embeds the user id. Redis holds
 * mostly short-lived copies, but the leaderboard sets have no TTL, so without
 * this sweep a deleted player would keep ranking.
 *
 * Throws on Redis errors so the deletion request is retried rather than
 * marked done with data left behind.
 */
@Injectable()
export class RedisErasureService {
  private readonly logger = new Logger(RedisErasureService.name);

  constructor(
    @Optional() @Inject(ERASURE_REDIS) private readonly redis?: Redis | null,
  ) {}

  get enabled(): boolean {
    return !!this.redis;
  }

  async purgeUser(
    userId: string,
    email?: string,
  ): Promise<RedisErasureSummary> {
    const redis = this.redis;
    if (!redis) return {};
    const summary: RedisErasureSummary = {};

    summary['redis:zsetMembers'] = await this.removeFromZsets(redis, userId);
    summary['redis:presence'] = await this.removePresence(redis, userId);
    summary['redis:queueEntries'] = await this.removeQueueEntries(
      redis,
      userId,
    );
    if (email) {
      summary['redis:lockout'] = await redis.del(
        ...LOCKOUT_KEYS.map((prefix) => `${prefix}${email}`),
      );
    }
    summary['redis:keysWithUserId'] = await this.deleteKeysContaining(
      redis,
      userId,
    );
    this.logger.log(`Redis erasure finished for ${userId}`);
    return summary;
  }

  private async removeFromZsets(redis: Redis, userId: string): Promise<number> {
    let removed = 0;
    for (const pattern of USER_ZSET_PATTERNS) {
      for await (const key of this.scan(redis, pattern)) {
        if ((await redis.type(key)) !== 'zset') continue;
        removed += await redis.zrem(key, userId);
      }
    }
    return removed;
  }

  private async removePresence(redis: Redis, userId: string): Promise<number> {
    const members: string[] = [];
    let cursor = '0';
    do {
      const [next, batch] = await redis.zscan(
        PRESENCE_KEY,
        cursor,
        'MATCH',
        `${userId}|*`,
        'COUNT',
        SCAN_COUNT,
      );
      cursor = next;
      for (let i = 0; i < batch.length; i += 2) members.push(batch[i]);
    } while (cursor !== '0');
    return members.length ? redis.zrem(PRESENCE_KEY, ...members) : 0;
  }

  /** Queue members are JSON blobs (user id, socket id, IP address). */
  private async removeQueueEntries(
    redis: Redis,
    userId: string,
  ): Promise<number> {
    let removed = 0;
    for await (const key of this.scan(redis, MATCHMAKING_QUEUE_PATTERN)) {
      if ((await redis.type(key)) !== 'zset') continue;
      const mine = (await redis.zrange(key, 0, -1)).filter((member) =>
        memberBelongsTo(member, userId),
      );
      if (mine.length) removed += await redis.zrem(key, ...mine);
    }
    return removed;
  }

  private async deleteKeysContaining(
    redis: Redis,
    userId: string,
  ): Promise<number> {
    let deleted = 0;
    let batch: string[] = [];
    const flush = async (): Promise<void> => {
      if (batch.length) deleted += await redis.unlink(...batch);
      batch = [];
    };
    for await (const key of this.scan(redis, `*${userId}*`)) {
      if (PROTECTED_PREFIXES.some((p) => key.startsWith(p))) continue;
      batch.push(key);
      if (batch.length >= DELETE_BATCH) await flush();
    }
    await flush();
    return deleted;
  }

  private async *scan(redis: Redis, pattern: string): AsyncGenerator<string> {
    let cursor = '0';
    do {
      const [next, keys] = await redis.scan(
        cursor,
        'MATCH',
        pattern,
        'COUNT',
        SCAN_COUNT,
      );
      cursor = next;
      for (const key of keys) yield key;
    } while (cursor !== '0');
  }
}

function memberBelongsTo(member: string, userId: string): boolean {
  if (member === userId) return true;
  try {
    const parsed = JSON.parse(member) as { userId?: unknown };
    return parsed.userId === userId;
  } catch {
    return false;
  }
}
