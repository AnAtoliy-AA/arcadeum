import type Redis from 'ioredis';
import { RedisErasureService } from './redis-erasure.service';

/** Just enough of ioredis for the sweep: strings and sorted sets. */
class FakeRedis {
  strings = new Map<string, string>();
  zsets = new Map<string, Map<string, number>>();
  failOn: string | null = null;

  private keys(): string[] {
    return [...this.strings.keys(), ...this.zsets.keys()];
  }
  private glob(pattern: string): RegExp {
    const body = pattern
      .split('*')
      .map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('.*');
    return new RegExp(`^${body}$`);
  }
  scan(_cursor: string, _m: string, pattern: string) {
    if (this.failOn === 'scan') return Promise.reject(new Error('redis down'));
    const re = this.glob(pattern);
    return Promise.resolve(['0', this.keys().filter((k) => re.test(k))]);
  }
  type(key: string) {
    return Promise.resolve(
      this.zsets.has(key) ? 'zset' : this.strings.has(key) ? 'string' : 'none',
    );
  }
  zrem(key: string, ...members: string[]) {
    const set = this.zsets.get(key);
    let n = 0;
    for (const m of members) if (set?.delete(m)) n += 1;
    return Promise.resolve(n);
  }
  zrange(key: string) {
    return Promise.resolve([...(this.zsets.get(key)?.keys() ?? [])]);
  }
  zscan(key: string, _c: string, _m: string, pattern: string) {
    const re = this.glob(pattern);
    const flat: string[] = [];
    for (const [m, score] of this.zsets.get(key) ?? [])
      if (re.test(m)) flat.push(m, String(score));
    return Promise.resolve(['0', flat]);
  }
  del(...keys: string[]) {
    return this.unlink(...keys);
  }
  unlink(...keys: string[]) {
    let n = 0;
    for (const k of keys) {
      if (this.strings.delete(k)) n += 1;
      if (this.zsets.delete(k)) n += 1;
    }
    return Promise.resolve(n);
  }
  zadd(key: string, score: number, member: string) {
    const set = this.zsets.get(key) ?? new Map<string, number>();
    set.set(member, score);
    this.zsets.set(key, set);
  }
}

const ME = '64b0c0ffee0000000000000a';
const OTHER = '64b0c0ffee0000000000000b';

function setup() {
  const redis = new FakeRedis();
  redis.zadd('leaderboard:s1:chess', 1200, ME);
  redis.zadd('leaderboard:s1:chess', 900, OTHER);
  redis.zadd('leaderboard:s2:go', 50, ME);
  redis.zadd('chess:matchmaking:blitz', 1500, ME);
  redis.strings.set(`chess:matchmaking:user:${ME}`, '{"rating":1500}');
  redis.zadd('arcadeum:online:users', 1, `${ME}|sock1`);
  redis.zadd('arcadeum:online:users', 1, `${ME}|sock2`);
  redis.zadd('arcadeum:online:users', 1, `${OTHER}|sock9`);
  redis.zadd(
    'mm:queue:chess::casual',
    1,
    JSON.stringify({ userId: ME, ip: '203.0.113.7' }),
  );
  redis.zadd(
    'mm:queue:chess::casual',
    2,
    JSON.stringify({ userId: OTHER, ip: '1.1.1.1' }),
  );
  redis.strings.set(`mm:queue:index:${ME}`, 'mm:queue:chess::casual');
  redis.strings.set('lockout:count:me@example.com', '3');
  redis.strings.set('lockout:until:me@example.com', '123');
  redis.strings.set(`room-lock:abc:${ME}`, '1');
  redis.strings.set(`bull:queue:job-${ME}`, 'keep');
  redis.strings.set(`unrelated:${OTHER}`, 'keep');
  const service = new RedisErasureService(redis as unknown as Redis);
  return { redis, service };
}

describe('RedisErasureService', () => {
  it('does nothing when Redis is not configured', async () => {
    const service = new RedisErasureService(null);
    expect(service.enabled).toBe(false);
    expect(await service.purgeUser(ME, 'me@example.com')).toEqual({});
  });

  it('removes the user from leaderboards, presence and queues', async () => {
    const { redis, service } = setup();
    const summary = await service.purgeUser(ME, 'me@example.com');

    expect([
      ...(redis.zsets.get('leaderboard:s1:chess')?.keys() ?? []),
    ]).toEqual([OTHER]);
    expect(redis.zsets.get('leaderboard:s2:go')?.size).toBe(0);
    expect(redis.zsets.get('chess:matchmaking:blitz')?.size).toBe(0);
    expect([
      ...(redis.zsets.get('arcadeum:online:users')?.keys() ?? []),
    ]).toEqual([`${OTHER}|sock9`]);
    const queue = [
      ...(redis.zsets.get('mm:queue:chess::casual')?.keys() ?? []),
    ];
    expect(queue).toHaveLength(1);
    expect(queue[0]).not.toContain('203.0.113.7');
    expect(summary['redis:zsetMembers']).toBe(3);
    expect(summary['redis:presence']).toBe(2);
    expect(summary['redis:queueEntries']).toBe(1);
  });

  it('deletes login lockout counters and keys that embed the user id', async () => {
    const { redis, service } = setup();
    await service.purgeUser(ME, 'me@example.com');
    expect(redis.strings.has('lockout:count:me@example.com')).toBe(false);
    expect(redis.strings.has('lockout:until:me@example.com')).toBe(false);
    expect(redis.strings.has(`mm:queue:index:${ME}`)).toBe(false);
    expect(redis.strings.has(`chess:matchmaking:user:${ME}`)).toBe(false);
    expect(redis.strings.has(`room-lock:abc:${ME}`)).toBe(false);
  });

  it('never touches other users or queue infrastructure keys', async () => {
    const { redis, service } = setup();
    await service.purgeUser(ME, 'me@example.com');
    expect(redis.strings.get(`bull:queue:job-${ME}`)).toBe('keep');
    expect(redis.strings.get(`unrelated:${OTHER}`)).toBe('keep');
    expect(redis.zsets.get('leaderboard:s1:chess')?.get(OTHER)).toBe(900);
  });

  it('is idempotent', async () => {
    const { service } = setup();
    await service.purgeUser(ME, 'me@example.com');
    const again = await service.purgeUser(ME, 'me@example.com');
    expect(again['redis:zsetMembers']).toBe(0);
    expect(again['redis:keysWithUserId']).toBe(0);
  });

  it('throws on a Redis failure so the deletion is retried', async () => {
    const { redis, service } = setup();
    redis.failOn = 'scan';
    await expect(service.purgeUser(ME)).rejects.toThrow('redis down');
  });
});
