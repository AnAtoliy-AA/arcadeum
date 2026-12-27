// Funnel instrumentation (roadmap 6C). Solo and Social conversion paths are
// tracked as separate cohorts — distinct event names plus a `funnelPath` prop
// — so dashboards can split cold-traffic (solo play) from invite-driven
// (social play) funnels. Attribution props are attached to every funnel event.

import { track, type AnalyticsPayload } from '@/shared/lib/analytics';
import { attributionEventProps } from './attribution';
import { trackMilestoneOnce } from './milestones';

export type FunnelPath = 'solo' | 'social';

export const FUNNEL_EVENTS = {
  soloGameStarted: 'solo.game.started',
  soloGameCompleted: 'solo.game.completed',
  socialRoomCreated: 'social.room.created',
  socialQuickplayStarted: 'social.quickplay.started',
  socialMatchmakingJoined: 'social.matchmaking.joined',
  socialMatchmakingMatched: 'social.matchmaking.matched',
  socialInviteLanded: 'social.invite.landed',
  socialInviteAccepted: 'social.invite.accepted',
  socialGameCompleted: 'social.game.completed',
  inviteShared: 'invite.shared',
  challengeShared: 'challenge.shared',
  postGameChallenge: 'post_game.challenge',
  postGameShare: 'post_game.share',
  postGamePlayAnother: 'post_game.play_another',
  shareConversionTracked: 'share.conversion.tracked',
} as const;

function trackFunnel(
  path: FunnelPath,
  event: string,
  props: AnalyticsPayload = {},
): void {
  const payload: AnalyticsPayload = attributionEventProps();
  payload.funnelPath = path;
  for (const key of Object.keys(props)) {
    payload[key] = props[key];
  }
  track(event, payload);
}

export function trackSoloGameStarted(gameId: string): void {
  trackFunnel('solo', FUNNEL_EVENTS.soloGameStarted, { gameId });
  trackMilestoneOnce('firstGameStarted', { gameId, funnelPath: 'solo' });
}

/** Single chokepoint for all game completions: statsStore.recordGameResult. */
export function trackGameCompleted(
  gameId: string,
  result: 'won' | 'lost' | 'draw',
  sessionId?: string,
): void {
  const isSocial = typeof sessionId === 'string' && sessionId.length > 0;
  const event = isSocial
    ? FUNNEL_EVENTS.socialGameCompleted
    : FUNNEL_EVENTS.soloGameCompleted;
  trackFunnel(isSocial ? 'social' : 'solo', event, {
    gameId,
    result,
    ...(isSocial ? { sessionId } : {}),
  });
  trackMilestoneOnce('firstGameFinished', {
    gameId,
    result,
    funnelPath: isSocial ? 'social' : 'solo',
  });
}

export function trackSocialRoomCreated(gameId: string): void {
  trackFunnel('social', FUNNEL_EVENTS.socialRoomCreated, { gameId });
}

export function trackSocialQuickplayStarted(
  gameId: string,
  mode: 'ai' | 'human',
): void {
  trackFunnel('social', FUNNEL_EVENTS.socialQuickplayStarted, { gameId, mode });
  trackMilestoneOnce('firstGameStarted', { gameId, funnelPath: 'social' });
}

export function trackSocialMatchmakingJoined(gameId: string): void {
  trackFunnel('social', FUNNEL_EVENTS.socialMatchmakingJoined, { gameId });
}

export function trackSocialMatchmakingMatched(
  gameId: string,
  roomId: string,
): void {
  trackFunnel('social', FUNNEL_EVENTS.socialMatchmakingMatched, {
    gameId,
    roomId,
  });
  trackMilestoneOnce('firstGameStarted', { gameId, funnelPath: 'social' });
}

/** Visitor opened an invite link (K-factor numerator candidate). */
export function trackSocialInviteLanded(roomId: string): void {
  trackFunnel('social', FUNNEL_EVENTS.socialInviteLanded, { roomId });
}

/** Invite link converted into a joined room. */
export function trackSocialInviteAccepted(
  roomId: string,
  gameId?: string,
): void {
  trackFunnel('social', FUNNEL_EVENTS.socialInviteAccepted, {
    roomId,
    gameId: gameId ?? null,
  });
  trackMilestoneOnce('firstGameStarted', {
    gameId: gameId ?? null,
    funnelPath: 'social',
  });
}

export function trackInviteShared(channel: string, roomId: string): void {
  trackFunnel('social', FUNNEL_EVENTS.inviteShared, { channel, roomId });
}

/** Post-game: player challenged a friend via share sheet. */
export function trackChallengeShared(gameId: string, roomId: string): void {
  trackFunnel('social', FUNNEL_EVENTS.challengeShared, { gameId, roomId });
}

/** Post-game: player clicked "Challenge a Friend" button. */
export function trackPostGameChallenge(gameId: string): void {
  trackFunnel('social', FUNNEL_EVENTS.postGameChallenge, { gameId });
}

/** Post-game: player clicked "Share Result" button. */
export function trackPostGameShare(gameId: string): void {
  trackFunnel('social', FUNNEL_EVENTS.postGameShare, { gameId });
}

/** Post-game: player clicked "Play Another Game" button. */
export function trackPostGamePlayAnother(gameId: string): void {
  trackFunnel('solo', FUNNEL_EVENTS.postGamePlayAnother, { gameId });
}

/** Signup completed via a referral code — conversion event. */
export function trackShareConversionTracked(referralCode: string): void {
  trackFunnel('social', FUNNEL_EVENTS.shareConversionTracked, {
    referralCode,
  });
}

/** Account created (email or OAuth). Reported once per browser. */
export function trackSignupCompleted(method: 'email' | 'oauth'): void {
  trackMilestoneOnce('signupCompleted', { method });
}
