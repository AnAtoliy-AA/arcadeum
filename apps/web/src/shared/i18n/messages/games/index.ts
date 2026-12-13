import type { SharedGamesMessages } from './shared/index';
import type { ArcadePetMessages } from './arcade-pet/index';
import type { CriticalGamesMessages } from './critical/index';
import type { TexasHoldemGamesMessages } from './texas-holdem';
import type { SeaBattleGamesMessages } from './sea-battle/index';
import type { GlimwormGamesMessages } from './glimworm/index';
import type { TicTacToeMessages } from './tic-tac-toe/index';
import type { CascadeMessages } from './cascade/index';
import type { ChessMessages } from './chess/index';
import type { CheckersMessages } from './checkers/index';
import type { CatDashMessages } from './cat-dash/index';
import type { BackgammonMessages } from './backgammon/index';
import type { HeartsMessages } from './hearts/index';
import type { SpadesMessages } from './spades/index';
import type { GoMessages } from './go/index';
import type { PachisiMessages } from './pachisi/index';
import type { TowerDefenseMessages } from './tower-defense/index';
import type { SolitaireMessages } from './solitaire/index';
import type { MinesweeperMessages } from './minesweeper/index';
import type { SudokuMessages } from './sudoku/index';
import type { Game2048Messages } from './game-2048/index';

export type GamesMessagesBundle = SharedGamesMessages &
  ArcadePetMessages &
  CriticalGamesMessages &
  TexasHoldemGamesMessages &
  SeaBattleGamesMessages &
  GlimwormGamesMessages &
  TicTacToeMessages &
  CascadeMessages &
  ChessMessages &
  CheckersMessages &
  CatDashMessages &
  BackgammonMessages &
  HeartsMessages &
  SpadesMessages &
  GoMessages &
  PachisiMessages &
  TowerDefenseMessages &
  SolitaireMessages &
  MinesweeperMessages &
  SudokuMessages &
  Game2048Messages;
