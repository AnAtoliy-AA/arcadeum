import type { ReplayFrame, ReplaySnapshot } from './replay.types';
import { arr, isRec, num, rec, str, type Rec } from './replay-readers';
import {
  projectBackgammon,
  projectCheckers,
  projectChess,
  projectGo,
  projectSeaBattle,
  projectTicTacToe,
} from './replay-project-boards';
import {
  projectCascade,
  projectCatDash,
  projectCritical,
  projectHoldem,
  projectPachisi,
  projectTrickGame,
} from './replay-project-tables';

import { projectTowerDefense } from './replay-project-strategy';

type Projector = (state: Rec) => ReplaySnapshot;

const PROJECTORS: Record<string, Projector> = {
  tic_tac_toe_v1: projectTicTacToe,
  chess_v1: projectChess,
  checkers_v1: projectCheckers,
  go_v1: projectGo,
  sea_battle_v1: projectSeaBattle,
  backgammon_v1: projectBackgammon,
  pachisi_v1: projectPachisi,
  cat_dash_v1: projectCatDash,
  critical_v1: projectCritical,
  cascade_v1: projectCascade,
  hearts_v1: projectTrickGame,
  spades_v1: projectTrickGame,
  texas_holdem_v1: projectHoldem,
  tower_defense_v1: projectTowerDefense,
};

export function hasReplayProjector(gameId: string): boolean {
  return gameId in PROJECTORS;
}

/**
 * Public, compact snapshot of a game state for replays. Returns null for
 * unknown games or states that do not have the expected shape.
 */
export function projectReplaySnapshot(
  gameId: string,
  state: unknown,
): ReplaySnapshot | null {
  const projector = PROJECTORS[gameId];
  if (!projector || !isRec(state)) return null;
  try {
    return projector(state);
  } catch {
    return null;
  }
}

function lastNotation(
  gameId: string,
  action: string,
  state: Rec,
): string | undefined {
  if (gameId !== 'chess_v1' || action !== 'move') return undefined;
  const history = arr(state.moveHistory);
  return str(rec(history[history.length - 1]).notation) ?? undefined;
}

function rolledDice(action: string, state: Rec): number[] | undefined {
  if (!action.includes('roll')) return undefined;
  const pair = arr(state.rolledDice).filter(
    (d): d is number => typeof d === 'number',
  );
  if (pair.length > 0) return pair;
  const die = num(state.lastDie) ?? num(state.die);
  return die === null ? undefined : [die];
}

export interface BuildReplayFrameInput {
  gameId: string;
  action: string;
  actorId: string;
  /** State after the action ran. */
  state: unknown;
  at?: Date;
}

export function buildReplayFrame(input: BuildReplayFrameInput): ReplayFrame {
  const state = rec(input.state);
  const frame: ReplayFrame = {
    action: input.action,
    actorId: input.actorId,
    at: (input.at ?? new Date()).toISOString(),
    snapshot: projectReplaySnapshot(input.gameId, state),
  };
  const notation = lastNotation(input.gameId, input.action, state);
  if (notation) frame.notation = notation;
  const dice = rolledDice(input.action, state);
  if (dice) frame.dice = dice;
  return frame;
}
