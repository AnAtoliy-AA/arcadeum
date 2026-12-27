// History Types

export interface HistoryParticipant {
  id: string;
  username: string;
  displayName?: string | null;
  email: string | null;
  isHost: boolean;
  /** Age policy keeps this player private: show the neutral label. */
  isPrivate?: boolean;
  equippedAvatarId?: string | null;
  equippedBadgeId?: string | null;
  equippedNameColorId?: string | null;
  equippedFrameId?: string | null;
  equippedAuraId?: string | null;
  equippedBannerId?: string | null;
}

export interface HistorySummary {
  roomId: string;
  sessionId: string | null;
  gameId: string;
  roomName: string;
  status: 'lobby' | 'in_progress' | 'completed' | 'waiting' | 'active';
  startedAt: string | null;
  completedAt: string | null;
  lastActivityAt: string;
  host: HistoryParticipant;
  participants: HistoryParticipant[];
  gameOptions?: {
    cardVariant?: string;
  };
}

export interface HistoryLogEntry {
  id: string;
  type: 'system' | 'action' | 'message';
  message: string;
  createdAt: string;
  scope?: 'all' | 'players';
  sender?: HistoryParticipant;
}

export interface HistoryDetail {
  summary: HistorySummary;
  logs: HistoryLogEntry[];
}
