import {
  GAME_PHASE,
  GRID_HEIGHT,
  GRID_WIDTH,
  MAX_TOWER_LEVEL,
  SELL_REFUND_RATIO,
  TOWER_STATS,
  TARGET_MODES,
  TOWER_TYPES,
} from './tower-defense.constants';
import { isPathCell } from './tower-defense.map';
import type {
  PlaceTowerPayload,
  SetTargetPayload,
  Tower,
  TowerDefensePlayer,
  TowerDefenseState,
  TowerIdPayload,
} from './tower-defense.types';

export type Validation = { ok: true } | { ok: false; error: string };

const ok = (): Validation => ({ ok: true });
const fail = (error: string): Validation => ({ ok: false, error });

/** Cost of raising `tower` to the next level. */
export function upgradeCost(tower: Pick<Tower, 'type' | 'level'>): number {
  return Math.round(TOWER_STATS[tower.type].cost * 0.75 * tower.level);
}

/** Gold returned for selling a tower. */
export function sellValue(tower: Pick<Tower, 'invested'>): number {
  return Math.floor(tower.invested * SELL_REFUND_RATIO);
}

export function currentPlayerId(state: TowerDefenseState): string | undefined {
  return state.playerOrder[state.currentTurnIndex];
}

function activePlayer(
  state: TowerDefenseState,
  userId: string,
): { player: TowerDefensePlayer } | { error: string } {
  if (state.phase !== GAME_PHASE.PLAYING)
    return { error: 'Game is not active' };
  const player = state.players.find((p) => p.playerId === userId);
  if (!player || !player.alive) return { error: 'Player not in game' };
  return { player };
}

function requireTurn(state: TowerDefenseState, userId: string): Validation {
  const res = activePlayer(state, userId);
  if ('error' in res) return fail(res.error);
  if (currentPlayerId(state) !== userId) return fail('Not your turn');
  return ok();
}

export function validatePlaceTower(
  state: TowerDefenseState,
  payload: PlaceTowerPayload | undefined,
  userId: string,
): Validation {
  const turn = requireTurn(state, userId);
  if (!turn.ok) return turn;
  if (
    !payload ||
    !(TOWER_TYPES as readonly string[]).includes(payload.type) ||
    !Number.isInteger(payload.x) ||
    !Number.isInteger(payload.y)
  )
    return fail('Invalid tower placement');
  const { x, y, type } = payload;
  if (x < 0 || y < 0 || x >= GRID_WIDTH || y >= GRID_HEIGHT)
    return fail('Cell is outside the board');
  if (isPathCell(x, y)) return fail('Cannot build on the enemy path');
  if (state.towers.some((t) => t.x === x && t.y === y))
    return fail('Cell is already occupied');
  const player = state.players.find((p) => p.playerId === userId);
  if (!player || player.gold < TOWER_STATS[type].cost)
    return fail('Not enough gold');
  return ok();
}

function ownTower(
  state: TowerDefenseState,
  payload: TowerIdPayload | undefined,
  userId: string,
): { tower: Tower } | { error: string } {
  const tower = state.towers.find((t) => t.id === payload?.towerId);
  if (!tower) return { error: 'Tower not found' };
  if (tower.ownerId !== userId)
    return { error: 'You can only manage your own towers' };
  return { tower };
}

export function validateUpgradeTower(
  state: TowerDefenseState,
  payload: TowerIdPayload | undefined,
  userId: string,
): Validation {
  const turn = requireTurn(state, userId);
  if (!turn.ok) return turn;
  const res = ownTower(state, payload, userId);
  if ('error' in res) return fail(res.error);
  if (res.tower.level >= MAX_TOWER_LEVEL) return fail('Tower is at max level');
  const player = state.players.find((p) => p.playerId === userId);
  if (!player || player.gold < upgradeCost(res.tower))
    return fail('Not enough gold');
  return ok();
}

export function validateSellTower(
  state: TowerDefenseState,
  payload: TowerIdPayload | undefined,
  userId: string,
): Validation {
  const turn = requireTurn(state, userId);
  if (!turn.ok) return turn;
  const res = ownTower(state, payload, userId);
  if ('error' in res) return fail(res.error);
  return ok();
}

export function validateSetTarget(
  state: TowerDefenseState,
  payload: SetTargetPayload | undefined,
  userId: string,
): Validation {
  const turn = requireTurn(state, userId);
  if (!turn.ok) return turn;
  const res = ownTower(state, payload, userId);
  if ('error' in res) return fail(res.error);
  if (!(TARGET_MODES as readonly unknown[]).includes(payload?.target))
    return fail('Unknown target mode');
  return ok();
}

export function validateEndTurn(
  state: TowerDefenseState,
  userId: string,
): Validation {
  return requireTurn(state, userId);
}

export function validateForfeit(
  state: TowerDefenseState,
  userId: string,
): Validation {
  const res = activePlayer(state, userId);
  return 'error' in res ? fail(res.error) : ok();
}
