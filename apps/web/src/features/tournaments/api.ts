import { apiClient } from '@/shared/lib/api-client';
import type {
  TournamentGameType,
  TournamentStatus,
} from '@/features/admin-tournaments/api';

export type EffectiveTournamentStatus =
  TournamentStatus | 'registration_closed' | 'awaiting_results';

export interface PublicTournamentItem {
  id: string;
  gameType: TournamentGameType;
  scheduledAt: string;
  registrationOpensAt: string | null;
  registrationClosesAt: string | null;
  maxPlayers: number;
  prizeDescription: string | null;
  resultText: string | null;
  entryFeeCoins: number;
  prizePoolCoins: number;
  status: TournamentStatus;
  effectiveStatus: EffectiveTournamentStatus;
  registeredCount: number;
  waitlistCount: number;
  isRegistered: boolean;
  isWaitlisted: boolean;
  name: string;
  description?: string;
}

export interface PublicTournamentsResponse {
  items: PublicTournamentItem[];
  total: number;
}

export interface FetchPublicTournamentsOptions {
  locale?: string;
  accessToken?: string | null;
  gameType?: TournamentGameType;
}

export function buildPublicTournamentsUrl(
  opts: FetchPublicTournamentsOptions,
): string {
  const qs = new URLSearchParams();
  if (opts.locale) qs.set('locale', opts.locale);
  if (opts.gameType) qs.set('gameType', opts.gameType);
  const s = qs.toString();
  return s ? `/tournaments?${s}` : '/tournaments';
}

export async function fetchPublicTournaments(
  opts: FetchPublicTournamentsOptions,
): Promise<PublicTournamentsResponse> {
  return apiClient.get<PublicTournamentsResponse>(
    buildPublicTournamentsUrl(opts),
    opts.accessToken ? { token: opts.accessToken } : undefined,
  );
}

export interface SeaBattleBlitzCaptain {
  userId: string;
  displayName: string | null;
  seed: number;
  waitlist: boolean;
  /** Age policy keeps this player private: `displayName` is a neutral fallback. */
  isPrivate?: boolean;
}

export interface SeaBattleBlitzCupResponse {
  tournament: PublicTournamentItem | null;
  bracket: TournamentBracketView | null;
  countdownSeconds: number;
  enabled?: boolean;
  captains?: SeaBattleBlitzCaptain[];
}

/** Games that run an automated weekly bracket cup (mirrors the BE registry). */
export type WeeklyCupGame = 'sea-battle' | 'checkers';

export type WeeklyCupResponse = SeaBattleBlitzCupResponse;

export async function fetchWeeklyCup(
  game: WeeklyCupGame,
  opts: FetchPublicTournamentsOptions,
): Promise<WeeklyCupResponse> {
  const qs = new URLSearchParams();
  if (opts.locale) qs.set('locale', opts.locale);
  const s = qs.toString();
  const base = `/tournaments/weekly-cups/${encodeURIComponent(game)}`;
  return apiClient.get<WeeklyCupResponse>(
    s ? `${base}?${s}` : base,
    opts.accessToken ? { token: opts.accessToken } : undefined,
  );
}

export async function fetchSeaBattleBlitzCup(
  opts: FetchPublicTournamentsOptions,
): Promise<SeaBattleBlitzCupResponse> {
  const qs = new URLSearchParams();
  if (opts.locale) qs.set('locale', opts.locale);
  const s = qs.toString();
  const url = s
    ? `/tournaments/sea-battle/blitz-cup?${s}`
    : '/tournaments/sea-battle/blitz-cup';
  return apiClient.get<SeaBattleBlitzCupResponse>(
    url,
    opts.accessToken ? { token: opts.accessToken } : undefined,
  );
}

export async function registerForTournament(
  id: string,
  accessToken: string,
): Promise<{ ok: true; waitlist: boolean }> {
  return apiClient.post<{ ok: true; waitlist: boolean }>(
    `/tournaments/${encodeURIComponent(id)}/register`,
    undefined,
    { token: accessToken },
  );
}

export async function unregisterFromTournament(
  id: string,
  accessToken: string,
): Promise<void> {
  await apiClient.delete<void>(
    `/tournaments/${encodeURIComponent(id)}/register`,
    { token: accessToken },
  );
}

export type BracketFormat = 'single_elimination' | 'round_robin';

export interface BracketMatchView {
  round: number;
  matchIndex: number;
  playerA: string | null;
  playerB: string | null;
  winnerUserId: string | null;
}

export interface TournamentBracketView {
  tournamentId: string;
  status: TournamentStatus;
  format: BracketFormat;
  rounds: BracketMatchView[][];
}

export interface TournamentBracketResponse {
  bracket: TournamentBracketView | null;
}

export async function fetchTournamentBracket(
  id: string,
  opts: { accessToken?: string | null } = {},
): Promise<TournamentBracketResponse> {
  return apiClient.get<TournamentBracketResponse>(
    `/tournaments/${encodeURIComponent(id)}/bracket`,
    opts.accessToken ? { token: opts.accessToken } : undefined,
  );
}
