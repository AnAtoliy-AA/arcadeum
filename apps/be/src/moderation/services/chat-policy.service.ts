import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../../auth/schemas/user.schema';
import { Sanction } from '../schemas/sanction.schema';
import { MODERATION_DEFAULTS } from '../moderation.constants';
import { ModerationSettingsService } from './moderation-settings.service';

export type ChatSendDecision =
  | { allowed: true; text: string; flagged: boolean }
  | {
      allowed: false;
      reason: 'muted' | 'blocked' | 'filtered';
      mutedUntil?: string | null;
    };

/** Error payload sent to clients when a chat message is refused. */
export type ChatRestrictedPayload = {
  message: 'chat_restricted';
  reason: 'muted' | 'blocked' | 'filtered';
  mutedUntil: string | null;
};

/**
 * Extract the chat_restricted payload from an error thrown by enforce(),
 * so socket handlers can tell the sender why their message was refused.
 */
export function chatRestrictionFrom(
  err: unknown,
): ChatRestrictedPayload | null {
  const holder = err as {
    getError?: () => unknown;
    getResponse?: () => unknown;
  };
  const body =
    typeof holder?.getError === 'function'
      ? holder.getError()
      : typeof holder?.getResponse === 'function'
        ? holder.getResponse()
        : null;
  if (
    body &&
    typeof body === 'object' &&
    (body as { message?: unknown }).message === 'chat_restricted'
  ) {
    return body as ChatRestrictedPayload;
  }
  return null;
}

const MAX_CACHE_ENTRIES = 5000;

/**
 * Single gate every chat surface (DMs, room chat, in-game notes) calls before
 * persisting a message: active mutes, user-to-user blocks and the word filter.
 * Minors' chat limits belong to the MINORS lane's AgePolicy and plug in here.
 */
@Injectable()
export class ChatPolicyService {
  private readonly muteCache = new Map<
    string,
    { at: number; until: Date | null; muted: boolean }
  >();

  constructor(
    @InjectModel(Sanction.name)
    private readonly sanctionModel: Model<Sanction>,
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
    private readonly settings: ModerationSettingsService,
  ) {}

  /** Drop cached mute state after a moderator mutes or unmutes someone. */
  invalidateMute(userId: string): void {
    this.muteCache.delete(userId);
  }

  async getActiveMute(
    userId: string,
  ): Promise<{ muted: boolean; until: Date | null }> {
    const now = Date.now();
    const cached = this.muteCache.get(userId);
    if (cached && now - cached.at < MODERATION_DEFAULTS.cacheTtlMs) {
      const stillMuted =
        cached.muted && (!cached.until || cached.until.getTime() > now);
      return { muted: stillMuted, until: cached.until };
    }
    const sanction = await this.sanctionModel
      .findOne({
        userId: { $eq: String(userId) },
        action: 'mute',
        active: true,
        $or: [{ until: null }, { until: { $gt: new Date(now) } }],
      })
      .sort({ until: -1 })
      .select('until')
      .lean<{ until: Date | null } | null>()
      .exec();
    const entry = {
      at: now,
      muted: Boolean(sanction),
      until: sanction?.until ?? null,
    };
    if (this.muteCache.size >= MAX_CACHE_ENTRIES) this.muteCache.clear();
    this.muteCache.set(userId, entry);
    return { muted: entry.muted, until: entry.until };
  }

  /** True when either side has blocked the other. */
  async isBlockedBetween(a: string, b: string): Promise<boolean> {
    if (!a || !b || a === b) return false;
    const ids = [a, b].filter((id) => Types.ObjectId.isValid(id));
    if (ids.length < 2) return false;
    const hit = await this.userModel
      .exists({
        $or: [
          { _id: { $eq: String(a) }, blockedUsers: { $eq: String(b) } },
          { _id: { $eq: String(b) }, blockedUsers: { $eq: String(a) } },
        ],
      })
      .exec();
    return Boolean(hit);
  }

  /** Ids the user has blocked plus ids that have blocked the user. */
  async getBlockRelations(userId: string): Promise<string[]> {
    if (!Types.ObjectId.isValid(userId)) return [];
    const [self, blockers] = await Promise.all([
      this.userModel
        .findById(userId)
        .select('blockedUsers')
        .lean<{ blockedUsers?: string[] } | null>()
        .exec(),
      this.userModel
        .find({ blockedUsers: { $eq: String(userId) } })
        .select('_id')
        .limit(1000)
        .lean<{ _id: Types.ObjectId }[]>()
        .exec(),
    ]);
    return [
      ...new Set([
        ...(self?.blockedUsers ?? []),
        ...blockers.map((b) => String(b._id)),
      ]),
    ];
  }

  /**
   * Like checkOutgoing, but throws `toError(payload)` when the message is
   * refused and returns the text to persist otherwise.
   */
  async enforce(
    senderId: string,
    text: string,
    recipientIds: readonly string[],
    toError: (payload: ChatRestrictedPayload) => Error,
  ): Promise<string> {
    const decision = await this.checkOutgoing(senderId, text, recipientIds);
    if (!decision.allowed) {
      throw toError({
        message: 'chat_restricted',
        reason: decision.reason,
        mutedUntil: decision.mutedUntil ?? null,
      });
    }
    return decision.text;
  }

  /** enforce() for HTTP-style callers: refusals become 403 responses. */
  enforceHttp(senderId: string, text: string): Promise<string> {
    return this.enforce(senderId, text, [], (p) => new ForbiddenException(p));
  }

  /**
   * Decide whether a message may be sent and return the (possibly masked)
   * text. `recipientIds` are checked for blocks; group/room chats pass none
   * and rely on client-side hiding of blocked senders.
   */
  async checkOutgoing(
    senderId: string,
    text: string,
    recipientIds: readonly string[] = [],
  ): Promise<ChatSendDecision> {
    const mute = await this.getActiveMute(senderId);
    if (mute.muted) {
      return {
        allowed: false,
        reason: 'muted',
        mutedUntil: mute.until ? mute.until.toISOString() : null,
      };
    }
    for (const recipientId of recipientIds) {
      if (await this.isBlockedBetween(senderId, recipientId)) {
        return { allowed: false, reason: 'blocked' };
      }
    }
    const filtered = await this.settings.filterChat(text);
    if (!filtered.allowed) return { allowed: false, reason: 'filtered' };
    return { allowed: true, text: filtered.text, flagged: filtered.flagged };
  }
}
