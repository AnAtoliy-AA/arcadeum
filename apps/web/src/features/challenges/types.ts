export type ChallengeSource = 'post_game' | 'room' | 'lobby' | 'share';
export type ChallengeStatus = 'open' | 'ended' | 'expired';

export interface ChallengeCreated {
  token: string;
  gameId: string;
  expiresAt: string;
}

/** PII-free preview of a challenge link. */
export interface ChallengePreview {
  gameId: string;
  status: ChallengeStatus;
  /** Public display name of a registered inviter; null for guests. */
  inviterName: string | null;
  expiresAt: string;
}

export interface ChallengeAccepted {
  roomId: string;
  gameId: string;
  inviteCode: string | null;
}
