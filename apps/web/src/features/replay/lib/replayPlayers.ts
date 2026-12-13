import type { ActivityFeedActor } from '@/shared/api/activity';
import type { ReplayDetail, ReplayPlayer } from './types';

export interface ReplayPlayerView {
  id: string;
  actor: ActivityFeedActor;
  isWinner: boolean;
}

/**
 * Actor for a replay player. Newer APIs send the age-policy aware `actor`;
 * older responses only have `displayName` (bots are `bot-*` ids).
 */
export function replayActor(player: ReplayPlayer): ActivityFeedActor {
  if (player.actor) return player.actor;
  const isBot = player.id.startsWith('bot-');
  const name = player.displayName?.trim() || null;
  return {
    kind: isBot ? 'bot' : name ? 'user' : 'hidden',
    name: isBot ? null : name,
    profileId: null,
    avatarId: null,
    frameId: null,
    role: player.role ?? null,
  };
}

export function replayPlayerViews(replay: ReplayDetail): ReplayPlayerView[] {
  const winners = new Set(replay.result?.winnerIds ?? []);
  return replay.players.map((p) => ({
    id: p.id,
    actor: replayActor(p),
    isWinner: winners.has(p.id),
  }));
}
