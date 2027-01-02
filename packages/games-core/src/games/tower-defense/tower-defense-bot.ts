import { randomInt } from '../../lib/random';
import {
  GRID_HEIGHT,
  GRID_WIDTH,
  MAX_TOWER_LEVEL,
  TOWER_STATS,
  TOWER_TYPES,
  type TowerType,
} from './tower-defense.constants';
import { isPathCell, pathCoverage } from './tower-defense.map';
import { towerDamage } from './tower-defense.sim';
import type {
  PlaceTowerPayload,
  TowerDefenseState,
  TowerIdPayload,
} from './tower-defense.types';
import { currentPlayerId, upgradeCost } from './tower-defense.validators';

export type TowerDefenseBotMove =
  | { action: 'place_tower'; payload: PlaceTowerPayload }
  | { action: 'upgrade_tower'; payload: TowerIdPayload }
  | { action: 'end_turn'; payload?: undefined };

interface Option {
  move: TowerDefenseBotMove;
  score: number;
}

/** Slow is worth roughly this much sustained damage to the rest of the defense. */
const FROST_UTILITY_DPS = 6;

function dpsValue(type: TowerType, level: number): number {
  const stats = TOWER_STATS[type];
  const dmg = towerDamage({ type, level });
  const splash = stats.splash > 0 ? 1.6 : 1 + 0.5 * stats.chain;
  const utility = stats.slow > 0 ? FROST_UTILITY_DPS : 0;
  return (dmg * splash) / stats.cooldown + utility;
}

type Tier = 'easy' | 'medium' | 'best';

function tierFor(difficulty: string | undefined): Tier {
  if (difficulty === 'beginner' || difficulty === 'easy') return 'easy';
  if (difficulty === 'intermediate' || difficulty === 'medium') return 'medium';
  return 'best';
}

/**
 * Framework-agnostic Tower Defense bot. Each call returns the next single
 * action for the player on the clock: it keeps building or upgrading while
 * gold allows, then ends the turn.
 *
 * Every affordable build/upgrade is scored by (path cells in range x damage
 * per second) per gold spent, so towers cluster on corners where the path
 * doubles back inside their range.
 */
export class TowerDefenseBot {
  pickMove(
    state: TowerDefenseState,
    botId: string,
  ): TowerDefenseBotMove | null {
    if (currentPlayerId(state) !== botId) return null;
    const player = state.players.find((p) => p.playerId === botId);
    if (!player?.alive) return null;

    const tier = tierFor(state.options.aiDifficulty);
    // Weaker bots sometimes bank their gold instead of spending it all.
    const ownTowers = state.towers.filter((t) => t.ownerId === botId).length;
    if (tier === 'easy' && ownTowers >= 2 && randomInt(100) < 30)
      return { action: 'end_turn' };

    const options = this.collectOptions(state, botId, player.gold);
    if (options.length === 0) return { action: 'end_turn' };
    options.sort((a, b) => b.score - a.score);

    const pool = tier === 'best' ? 1 : tier === 'medium' ? 3 : 6;
    const pick = options[randomInt(Math.min(pool, options.length))];
    return pick.move;
  }

  private collectOptions(
    state: TowerDefenseState,
    botId: string,
    gold: number,
  ): Option[] {
    const options: Option[] = [];
    const occupied = new Set(state.towers.map((t) => `${t.x},${t.y}`));

    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        if (isPathCell(x, y) || occupied.has(`${x},${y}`)) continue;
        for (const type of TOWER_TYPES) {
          const stats = TOWER_STATS[type];
          if (stats.cost > gold) continue;
          const score =
            (pathCoverage(x, y, stats.range) * dpsValue(type, 1)) / stats.cost;
          if (score <= 0) continue;
          options.push({
            move: { action: 'place_tower', payload: { type, x, y } },
            score,
          });
        }
      }
    }

    for (const tower of state.towers) {
      if (tower.ownerId !== botId || tower.level >= MAX_TOWER_LEVEL) continue;
      const cost = upgradeCost(tower);
      if (cost > gold) continue;
      const gain =
        dpsValue(tower.type, tower.level + 1) -
        dpsValue(tower.type, tower.level);
      const score =
        (pathCoverage(tower.x, tower.y, TOWER_STATS[tower.type].range) * gain) /
        cost;
      if (score <= 0) continue;
      options.push({
        move: { action: 'upgrade_tower', payload: { towerId: tower.id } },
        score,
      });
    }
    return options;
  }
}
