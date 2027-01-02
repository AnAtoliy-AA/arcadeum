export type ChallengeStatus = 'open' | 'ended' | 'expired';

export interface ChallengeCreatedView {
  token: string;
  gameId: string;
  expiresAt: string;
}

/** Public, PII-free preview shown on the challenge landing page. */
export interface ChallengePublicView {
  gameId: string;
  status: ChallengeStatus;
  /** Public display name of a registered inviter; null for guests. */
  inviterName: string | null;
  expiresAt: string;
}

export interface ChallengeAcceptView {
  roomId: string;
  gameId: string;
  inviteCode: string | null;
}

export interface ChallengeStatsView {
  windowDays: number;
  created: number;
  accepted: number;
  completed: number;
  rewarded: number;
  /** Total reward currency paid out to inviters in the window. */
  payout: number;
}

/** Admin review row for a challenge whose reward was blocked as suspicious. */
export interface ChallengeFlaggedView {
  id: string;
  inviterId: string;
  friendId: string | null;
  reason: string;
  gameId: string;
  completedAt: string | null;
}
