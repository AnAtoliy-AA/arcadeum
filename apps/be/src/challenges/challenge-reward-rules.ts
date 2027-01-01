import { createHash } from 'crypto';
import { Types } from 'mongoose';

/** A link visit. Only a salted hash of the IP is stored, never the raw IP. */
export interface ChallengeVisitor {
  userId: string | null;
  ipHash: string;
}

/** A friend game shorter than this cannot earn the inviter a reward. */
export const MIN_FRIEND_GAME_MS = 20_000;
/** Rewards that may come from one network (hashed IP) per UTC day. */
export const MAX_REWARDS_PER_IP_DAY = 3;
/** Rewards one friend account may trigger per UTC day. */
export const MAX_REWARDS_PER_FRIEND_DAY = 3;
/** The same inviter and friend pair earns at most one reward per window. */
export const PAIR_REPEAT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
/** Visits remembered per challenge. */
export const MAX_VISITORS = 20;

export type ChallengeBlockReason =
  | 'friend_guest'
  | 'no_link_visit'
  | 'too_short'
  | 'same_ip'
  | 'ip_cap'
  | 'friend_cap'
  | 'pair_repeat'
  | 'daily_cap';

/** Reasons admins should look at (as opposed to ordinary "not eligible"). */
export const SUSPICIOUS_REASONS: ReadonlySet<ChallengeBlockReason> = new Set([
  'too_short',
  'same_ip',
  'ip_cap',
  'friend_cap',
  'pair_repeat',
]);

export function hashIp(ip: string): string {
  return createHash('sha256')
    .update(`challenge:ip:${ip}`)
    .digest('hex')
    .slice(0, 24);
}

/** A registered account id is a Mongo ObjectId; guest and bot ids are not. */
export function isRegisteredId(id: string | null | undefined): id is string {
  return (
    typeof id === 'string' &&
    Types.ObjectId.isValid(id) &&
    new Types.ObjectId(id).toHexString() === id
  );
}

export function utcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Pure checks on who opened the link and how long the game lasted.
 * Returns the first failing reason, or null when the friend looks real.
 */
export function evaluateFriend(input: {
  friendIds: string[];
  visitors: ChallengeVisitor[];
  inviterIpHash: string | null | undefined;
  durationMs: number | undefined;
}): { reason: ChallengeBlockReason | null; visitor: ChallengeVisitor | null } {
  const registered = input.friendIds.filter(isRegisteredId);
  if (registered.length === 0) return { reason: 'friend_guest', visitor: null };
  // The friend opened the link signed in, or as a guest before signing up.
  const mine = input.visitors.filter(
    (v) => !isRegisteredId(v.userId) || registered.includes(v.userId),
  );
  if (mine.length === 0) return { reason: 'no_link_visit', visitor: null };
  if (input.durationMs !== undefined && input.durationMs < MIN_FRIEND_GAME_MS) {
    return { reason: 'too_short', visitor: mine[0] };
  }
  const sameIp = mine.find(
    (v) => input.inviterIpHash && v.ipHash === input.inviterIpHash,
  );
  if (sameIp) return { reason: 'same_ip', visitor: sameIp };
  return { reason: null, visitor: mine[0] };
}
