/**
 * Replay frames (format v2).
 *
 * The backend records one compact, public snapshot per executed action so a
 * replay can be stepped from the first move to the last without re-running
 * engines (several engines are random: dice, shuffles). Snapshots only carry
 * what a spectator of the finished game may see.
 */

export const REPLAY_FORMAT_VERSION = 2;

/** Hard cap on recorded frames per session (keeps documents small). */
export const MAX_REPLAY_FRAMES = 1500;

export interface ReplayCell {
  row: number;
  col: number;
}

export interface TicTacToeSnapshot {
  kind: 'tic_tac_toe';
  /** Player symbol per cell (X, O, ...), null when empty. */
  board: (string | null)[][];
  winLine: ReplayCell[] | null;
}

export interface ChessSnapshot {
  kind: 'chess';
  /** One string per row, top row = rank 8. FEN letters, '.' = empty. */
  rows: string[];
  check: boolean;
  lastMove: { from: ReplayCell; to: ReplayCell } | null;
}

export interface CheckersSnapshot {
  kind: 'checkers';
  /** '.' empty, 'a'/'A' first player's man/king, 'b'/'B' second player's. */
  rows: string[];
  /** Piece colors in player order (e.g. ['red', 'black']). */
  colors: string[];
}

export interface GoSnapshot {
  kind: 'go';
  /** '.' empty, 'b' black stone, 'w' white stone. */
  rows: string[];
  lastMove: ReplayCell | null;
  captures: { black: number; white: number };
}

export interface SeaBattleBoardSnapshot {
  playerId: string;
  /** Digits per cell: 0 water, 1 ship, 2 hit, 3 miss, 4 sunk ship. */
  rows: string[];
}

export interface SeaBattleSnapshot {
  kind: 'sea_battle';
  boards: SeaBattleBoardSnapshot[];
  lastShot: { targetId: string; row: number; col: number } | null;
}

export interface BackgammonSnapshot {
  kind: 'backgammon';
  /** Player ids in color order: index 0 = first player. */
  playerIds: string[];
  /** 24 points; owner is an index into playerIds, -1 when empty. */
  points: Array<{ owner: number; count: number }>;
  bar: number[];
  off: number[];
  dice: number[];
}

export interface RaceSnapshot {
  kind: 'race';
  /** Finish line (progress value of a finished token). */
  length: number;
  players: Array<{ playerId: string; color: string | null; tokens: number[] }>;
  die: number | null;
}

export interface TablePlayerSnapshot {
  playerId: string;
  out: boolean;
  cards?: number;
  score?: number;
  chips?: number;
  bet?: number;
  tricks?: number;
  bid?: number | null;
}

export interface TableSnapshot {
  kind: 'table';
  players: TablePlayerSnapshot[];
  deck?: number;
  discard?: number;
  pot?: number;
  /** Public cards on the table (trick, community cards, top card). */
  cards: string[];
}

export interface TowerDefenseTowerSnapshot {
  id: number;
  ownerId: string;
  type: string;
  level: number;
  x: number;
  y: number;
}

export interface TowerDefensePlayerSnapshot {
  playerId: string;
  gold: number;
  kills: number;
  alive: boolean;
}

export interface TowerDefenseWaveSnapshot {
  wave: number;
  enemiesTotal: number;
  killed: number;
  leaked: number;
  baseDamage: number;
}

export interface TowerDefenseSnapshot {
  kind: 'tower_defense';
  width: number;
  height: number;
  towers: TowerDefenseTowerSnapshot[];
  /** The wave that will run next (1-based). */
  wave: number;
  totalWaves: number;
  baseHealth: number;
  maxBaseHealth: number;
  players: TowerDefensePlayerSnapshot[];
  /** Outcome of the last resolved wave (enemies are simulated, not stored). */
  lastWave: TowerDefenseWaveSnapshot | null;
  result: 'victory' | 'defeat' | null;
}

export type ReplaySnapshot =
  | TicTacToeSnapshot
  | ChessSnapshot
  | CheckersSnapshot
  | GoSnapshot
  | SeaBattleSnapshot
  | BackgammonSnapshot
  | RaceSnapshot
  | TableSnapshot
  | TowerDefenseSnapshot;

export type ReplaySnapshotKind = ReplaySnapshot['kind'];

export interface ReplayFrame {
  /** Engine action name (e.g. place_mark, move, roll_dice). */
  action: string;
  actorId: string;
  /** ISO timestamp of the action. */
  at: string;
  snapshot: ReplaySnapshot | null;
  /** Move notation when the game has one (chess SAN). */
  notation?: string;
  /** Dice rolled by this action, when any. */
  dice?: number[];
}
