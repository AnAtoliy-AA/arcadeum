export interface GameRoomMemberSummary {
  id: string;
  displayName: string;
  username?: string | null;
  email?: string | null;
  isHost: boolean;
  /** Prestige role (premium/vip/supporter/…) for the VIP avatar treatment. */
  role?: string | null;
  equippedAvatarId?: string | null;
  equippedBadgeId?: string | null;
  equippedNameColorId?: string | null;
  equippedFrameId?: string | null;
  equippedAuraId?: string | null;
  equippedBannerId?: string | null;
  equippedBackgroundId?: string | null;
  /** Age policy keeps this player private from non-participants. */
  isPrivate?: boolean;
}

// Game Options Interface
export interface GameOptions {
  allowActionCardCombos?: boolean;
  idleTimerEnabled?: boolean;
  cardVariant?: string; // e.g. 'cyberpunk', 'underwater', 'crime', 'horror', 'adventure'
  rematchInvitedUsers?: { id: string; displayName: string }[];
  rematchDeclinedUsers?: { id: string; displayName: string }[];
  rematchInvitedIds?: string[];
  rematchDeclinedIds?: string[];
  rematchPreviousRoomId?: string;
  rematchMessage?: string;
  [key: string]: unknown;
}

export const GAME_ROOM_STATUS = {
  LOBBY: 'lobby',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
} as const;

export type GameRoomStatus =
  (typeof GAME_ROOM_STATUS)[keyof typeof GAME_ROOM_STATUS];

export interface GameRoomSummary {
  id: string;
  gameId: string;
  name: string;
  hostId: string;
  visibility: 'public' | 'private';
  playerCount: number;
  maxPlayers: number | null;
  /** Final roster size, locked when the game starts (absent for old rooms). */
  startedWith?: number | null;
  createdAt: string;
  status: GameRoomStatus;
  notes?: string | null;
  inviteCode?: string;
  hasPassword?: boolean;
  gameOptions?: GameOptions;
  rematchInvitedUsers?: GameRoomMemberSummary[];
  rematchDeclinedUsers?: GameRoomMemberSummary[];
  /** True when the viewer has a pending invitation they have not accepted. */
  viewerInvited?: boolean;
  viewerRole?: 'host' | 'participant' | 'none';
  host?: GameRoomMemberSummary;
  members?: GameRoomMemberSummary[];
  chatLogs?: Array<{
    id: string;
    senderId: string;
    senderName: string;
    message: string;
    scope: string;
    createdAt: string;
  }>;
}

export interface GameSessionSummary {
  id: string;
  roomId: string;
  gameId: string;
  engine: string;
  status: 'waiting' | 'active' | 'completed';
  state: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface GameInitialData {
  room?: GameRoomSummary;
  session?: unknown;
}

// ===== COMBO CARDS (for combos) =====
export type CriticalComboCard =
  | 'collection_alpha'
  | 'collection_beta'
  | 'collection_gamma'
  | 'collection_delta'
  | 'collection_epsilon';

export const COMBO_CARDS: CriticalComboCard[] = [
  'collection_alpha',
  'collection_beta',
  'collection_gamma',
  'collection_delta',
  'collection_epsilon',
];

// ===== SPECIAL CARDS (cannot be used in combos) =====
export const SPECIAL_CARDS = ['critical_event', 'neutralizer'] as const;

// ===== BASE GAME CARDS =====
export type BaseActionCard =
  'strike' | 'evade' | 'trade' | 'reorder' | 'insight' | 'cancel';

export const BASE_ACTION_CARDS: BaseActionCard[] = [
  'strike',
  'evade',
  'trade',
  'reorder',
  'insight',
  'cancel',
];

// ===== ATTACK PACK EXPANSION CARDS =====
export type AttackPackCard =
  | 'targeted_strike'
  | 'private_strike'
  | 'recursive_strike'
  | 'mega_evade'
  | 'invert';

export const ATTACK_PACK_CARDS: AttackPackCard[] = [
  'targeted_strike',
  'private_strike',
  'recursive_strike',
  'mega_evade',
  'invert',
];

// ===== FUTURE PACK EXPANSION CARDS =====
export type FuturePackCard =
  | 'see_future_5x'
  | 'alter_future_3x'
  | 'alter_future_5x'
  | 'reveal_future_3x'
  | 'share_future_3x'
  | 'draw_bottom'
  | 'swap_top_bottom'
  | 'bury';

export const FUTURE_PACK_CARDS: FuturePackCard[] = [
  'see_future_5x',
  'alter_future_3x',
  'alter_future_5x',
  'reveal_future_3x',
  'share_future_3x',
  'draw_bottom',
  'swap_top_bottom',
  'bury',
];

// ===== THEFT PACK EXPANSION CARDS =====
export type TheftPackCard =
  | 'wildcard' // Wildcard for combos
  | 'mark' // Tag a card to steal later
  | 'steal_draw' // Steal next drawn card
  | 'stash'; // Protected storage

export const THEFT_PACK_CARDS: TheftPackCard[] = [
  'wildcard',
  'mark',
  'steal_draw',
  'stash',
];

// ===== CHAOS PACK EXPANSION CARDS =====
export type ChaosPackCard =
  | 'critical_implosion'
  | 'containment_field'
  | 'fission'
  | 'tribute'
  | 'blackout';

export const CHAOS_PACK_CARDS: ChaosPackCard[] = [
  'critical_implosion',
  'containment_field',
  'fission',
  'tribute',
  'blackout',
];

// ===== DEITY PACK EXPANSION CARDS =====
export type DeityPackCard = 'omniscience' | 'miracle' | 'smite' | 'rapture';

export const DEITY_PACK_CARDS: DeityPackCard[] = [
  'omniscience',
  'miracle',
  'smite',
  'rapture',
];

export type CriticalCard =
  | 'critical_event'
  | 'neutralizer'
  | BaseActionCard
  | CriticalComboCard
  | AttackPackCard
  | FuturePackCard
  | TheftPackCard
  | ChaosPackCard
  | DeityPackCard;

// Marked card info for theft mechanics
export interface MarkedCardInfo {
  cardIndex: number;
  markedBy: string; // Player ID who marked the card
}

export interface CriticalPlayerState {
  playerId: string;
  hand: CriticalCard[];
  alive: boolean;
  stash?: CriticalCard[]; // Protected cards (Tower of Power)
  markedCards?: MarkedCardInfo[]; // Cards marked for stealing
  pendingStealDraw?: string; // Player ID who will steal next draw
}

// ===== SHARED TYPES =====
export type ChatScope = 'all' | 'players' | 'private' | 'team';

/**
 * Structured event kind for moment-to-moment HUD feedback. Optional for
 * backwards compatibility — when absent, the client falls back to string
 * matching on the message text. New emitters should set this so the UI
 * doesn't depend on log message phrasing surviving i18n or refactors.
 */
export type CriticalLogKind =
  'play' | 'draw' | 'defuse' | 'eliminated' | 'critical' | 'system';

export interface CriticalLogEntry {
  id: string;
  type: 'system' | 'action' | 'message';
  kind?: CriticalLogKind;
  message: string;
  createdAt: string;
  senderId?: string | null;
  senderName?: string | null;
  targetId?: string | null;
  scope?: ChatScope;
}

export interface CriticalSnapshot {
  deck: CriticalCard[];
  discardPile: CriticalCard[];
  playerOrder: string[];
  currentTurnIndex: number;
  pendingDraws: number;
  pendingDefuse: string | null; // Player ID who must play defuse, null if none
  pendingFavor: {
    requesterId: string;
    targetId: string;
  } | null; // Pending favor request, null if none
  pendingAlter: {
    playerId: string;
    count: number; // 3 or 5
    isShare?: boolean; // if true, it's Share the Future
  } | null; // Pending alter future action
  pendingAction: {
    type: string;
    playerId: string;
    payload?: unknown;
    nopeCount: number;
  } | null; // Action that can be noped
  players: CriticalPlayerState[];
  logs: CriticalLogEntry[];
  allowActionCardCombos: boolean; // House rule: allow any matching cards for combos
  /**
   * Server-authoritative draw-elimination odds (0-100). When present,
   * the ThreatStrip uses this directly instead of its visible-cards
   * approximation. Computed as (criticals_remaining / deck.length) × 100.
   * Optional for forward compat — older servers don't emit it and the
   * client falls back to its lower-bound estimate.
   */
  overloadOdds?: number | null;
  /**
   * Raw count of dangerous cards remaining in the deck (same semantics
   * as `overloadOdds`: counts `critical_event` always plus face-up
   * `critical_implosion` when armed). Lets the ThreatStrip render the
   * `△ N left` tail alongside the percentage. Optional for forward
   * compat with older snapshots.
   */
  criticalsRemaining?: number | null;
  /**
   * Count of deck cards the snapshot is masking from this client
   * (Tracker reveal, future-peek, etc.) that aren't already represented
   * as `'hidden'` entries inside `deck`. Folded into the ThreatStrip's
   * client-fallback denominator. Optional for forward compat — when
   * the server doesn't emit it the client treats it as zero.
   */
  hiddenCount?: number;
}

// Texas Hold'em types
export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank =
  '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  suit: Suit;
  rank: Rank;
}

export type BettingRound = 'pre-flop' | 'flop' | 'turn' | 'river' | 'showdown';

export type PlayerAction =
  'fold' | 'check' | 'call' | 'raise' | 'all-in' | 'waiting';

export interface TexasHoldemPlayerState {
  playerId: string;
  chips: number;
  hand: Card[];
  currentBet: number;
  totalBet: number;
  folded: boolean;
  allIn: boolean;
  lastAction?: PlayerAction;
}

export interface TexasHoldemLogEntry {
  id: string;
  type: 'system' | 'action' | 'message';
  message: string;
  createdAt: string;
  senderId?: string | null;
  senderName?: string | null;
  targetId?: string | null;
  scope?: ChatScope;
}

export interface TexasHoldemSnapshot {
  deck: Card[];
  communityCards: Card[];
  pot: number;
  sidePots: Array<{ amount: number; eligiblePlayers: string[] }>;
  playerOrder: string[];
  dealerIndex: number;
  currentTurnIndex: number;
  bettingRound: BettingRound;
  currentBet: number;
  players: TexasHoldemPlayerState[];
  logs: TexasHoldemLogEntry[];
  lastToRaise: number | null;
  roundComplete: boolean;
}
