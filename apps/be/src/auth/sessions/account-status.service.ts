import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../schemas/user.schema';

/** How long a status lookup is trusted. Bans also invalidate explicitly. */
export const ACCOUNT_STATUS_TTL_MS = 15_000;
const MAX_ENTRIES = 10_000;

interface StatusRow {
  isBlocked?: boolean;
  deletedAt?: Date | null;
}

/**
 * Cheap "may this account hold a session?" check used on every authenticated
 * request and socket handshake. Results are cached in process for a few
 * seconds so the database is hit at most once per user per window; ban and
 * unban paths call markBlocked / invalidate so the local instance reacts at
 * once and other instances converge within the TTL.
 */
@Injectable()
export class AccountStatusService {
  private readonly logger = new Logger(AccountStatusService.name);
  private readonly cache = new Map<string, { at: number; blocked: boolean }>();

  constructor(@InjectModel(User.name) private readonly users: Model<User>) {}

  /** True when the account is banned, suspended, age-locked or deleted. */
  async isBlocked(userId: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(userId)) return false; // guest ids
    const hit = this.cache.get(userId);
    if (hit && Date.now() - hit.at < ACCOUNT_STATUS_TTL_MS) return hit.blocked;
    try {
      const row = await this.users
        .findById(userId)
        .select('isBlocked deletedAt')
        .lean<StatusRow | null>()
        .exec();
      const blocked = !!row && (row.isBlocked === true || !!row.deletedAt);
      this.remember(userId, blocked);
      return blocked;
    } catch (err) {
      // A database blip must not log everybody out: keep the last answer.
      this.logger.warn(`Account status lookup failed: ${String(err)}`);
      return hit?.blocked ?? false;
    }
  }

  markBlocked(userId: string): void {
    this.remember(userId, true);
  }

  invalidate(userId: string): void {
    this.cache.delete(userId);
  }

  private remember(userId: string, blocked: boolean): void {
    if (this.cache.size >= MAX_ENTRIES) {
      for (const oldest of this.cache.keys()) {
        this.cache.delete(oldest);
        break;
      }
    }
    this.cache.set(userId, { at: Date.now(), blocked });
  }
}
