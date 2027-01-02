import { BaseGameEngine } from '../../base/base-game-engine.abstract';
import type {
  GameActionContext,
  GameActionResult,
  GameMetadata,
  GameResult,
} from '../../base/game-engine.interface';
import { randomInt } from '../../lib/random';
import {
  DIFFICULTY_SETTINGS,
  ENDLESS_WIN_WAVES,
  RULES_VERSION,
  DEFAULT_OPTIONS,
  GAME_PHASE,
  MAX_PLAYERS,
  MIN_PLAYERS,
  TOWER_STATS,
  WAVES_BY_MODE,
} from './tower-defense.constants';
import { clearBonus, simulateWave } from './tower-defense.sim';
import type {
  InitializeConfig,
  PlaceTowerPayload,
  SetTargetPayload,
  TowerDefenseState,
  TowerIdPayload,
} from './tower-defense.types';
import { validateTowerDefenseConfig } from './tower-defense.config';
import {
  currentPlayerId,
  sellValue,
  upgradeCost,
  validateEndTurn,
  validateForfeit,
  validatePlaceTower,
  validateSellTower,
  validateSetTarget,
  validateUpgradeTower,
} from './tower-defense.validators';

export const ACTION = {
  PLACE_TOWER: 'place_tower',
  UPGRADE_TOWER: 'upgrade_tower',
  SELL_TOWER: 'sell_tower',
  SET_TARGET: 'set_target',
  END_TURN: 'end_turn',
  FORFEIT: 'forfeit',
} as const;

/**
 * Co-op, turn-based tower defense. Players take build turns in sequence; when
 * the last living player ends their turn the server resolves the wave with a
 * deterministic simulation. Survive every wave to win together.
 */
export class TowerDefenseEngine extends BaseGameEngine<TowerDefenseState> {
  getMetadata(): GameMetadata {
    return {
      gameId: 'tower_defense_v1',
      name: 'Tower Defense',
      minPlayers: MIN_PLAYERS,
      maxPlayers: MAX_PLAYERS,
      version: '1.0.0',
      description:
        'Co-op turn-based tower defense: build, upgrade and survive every wave',
      category: 'Strategy',
    };
  }

  initializeState(
    playerIds: string[],
    config?: InitializeConfig,
  ): TowerDefenseState {
    const options = { ...DEFAULT_OPTIONS, ...(config?.options ?? {}) };
    options.theme = options.theme ?? options.variant ?? DEFAULT_OPTIONS.theme;
    const settings =
      DIFFICULTY_SETTINGS[options.difficulty ?? 'normal'] ??
      DIFFICULTY_SETTINGS.normal;
    // Fairness: a random player opens the first build round.
    const starter = playerIds.length > 0 ? randomInt(playerIds.length) : 0;
    return {
      phase: GAME_PHASE.PLAYING,
      options,
      players: playerIds.map((id) => ({
        playerId: id,
        alive: true,
        gold: settings.startGold,
        kills: 0,
        towersBuilt: 0,
        goldSpent: 0,
      })),
      playerOrder: [...playerIds],
      currentTurnIndex: starter,
      roundStarterIndex: starter,
      endedThisRound: [],
      wave: 1,
      totalWaves: WAVES_BY_MODE[options.mode],
      baseHealth: settings.baseHealth,
      maxBaseHealth: settings.baseHealth,
      towers: [],
      nextTowerId: 1,
      lastWave: null,
      result: null,
      enemiesDefeated: 0,
      logs: [this.createLogEntry('system', 'Defend the base!')],
    };
  }

  validateConfig(config: Record<string, unknown>): boolean {
    return validateTowerDefenseConfig(config);
  }

  validateAction(
    state: TowerDefenseState,
    action: string,
    context: GameActionContext,
    payload?: unknown,
  ): boolean {
    switch (action) {
      case ACTION.PLACE_TOWER:
        return validatePlaceTower(
          state,
          payload as PlaceTowerPayload,
          context.userId,
        ).ok;
      case ACTION.UPGRADE_TOWER:
        return validateUpgradeTower(
          state,
          payload as TowerIdPayload,
          context.userId,
        ).ok;
      case ACTION.SELL_TOWER:
        return validateSellTower(
          state,
          payload as TowerIdPayload,
          context.userId,
        ).ok;
      case ACTION.SET_TARGET:
        return validateSetTarget(
          state,
          payload as SetTargetPayload,
          context.userId,
        ).ok;
      case ACTION.END_TURN:
        return validateEndTurn(state, context.userId).ok;
      case ACTION.FORFEIT:
        return validateForfeit(state, context.userId).ok;
      default:
        return false;
    }
  }

  executeAction(
    state: TowerDefenseState,
    action: string,
    context: GameActionContext,
    payload?: unknown,
  ): GameActionResult<TowerDefenseState> {
    switch (action) {
      case ACTION.PLACE_TOWER:
        return this.placeTower(state, context, payload as PlaceTowerPayload);
      case ACTION.UPGRADE_TOWER:
        return this.upgradeTower(state, context, payload as TowerIdPayload);
      case ACTION.SELL_TOWER:
        return this.sellTower(state, context, payload as TowerIdPayload);
      case ACTION.SET_TARGET:
        return this.setTarget(state, context, payload as SetTargetPayload);
      case ACTION.END_TURN:
        return this.endTurn(state, context);
      case ACTION.FORFEIT:
        return this.forfeit(state, context);
      default:
        return this.errorResult(`Unknown action: ${action}`);
    }
  }

  isGameOver(state: TowerDefenseState): boolean {
    return state.phase === GAME_PHASE.GAME_OVER;
  }

  getWinners(state: TowerDefenseState): string[] {
    if (state.result !== 'victory') return [];
    return state.players.filter((p) => p.alive).map((p) => p.playerId);
  }

  getResult(state: TowerDefenseState): GameResult {
    if (!this.isGameOver(state)) return { winnerIds: [], isDraw: false };
    // Co-op: a lost defense is a loss for everyone, never a draw.
    return { winnerIds: this.getWinners(state), isDraw: false };
  }

  sanitizeStateForPlayer(state: TowerDefenseState): Partial<TowerDefenseState> {
    return state;
  }

  getAvailableActions(state: TowerDefenseState, playerId: string): string[] {
    if (state.phase !== GAME_PHASE.PLAYING) return [];
    const player = state.players.find((p) => p.playerId === playerId);
    if (!player?.alive) return [];
    if (currentPlayerId(state) !== playerId) return [ACTION.FORFEIT];
    return [
      ACTION.PLACE_TOWER,
      ACTION.UPGRADE_TOWER,
      ACTION.SELL_TOWER,
      ACTION.SET_TARGET,
      ACTION.END_TURN,
      ACTION.FORFEIT,
    ];
  }

  private placeTower(
    state: TowerDefenseState,
    context: GameActionContext,
    payload: PlaceTowerPayload,
  ): GameActionResult<TowerDefenseState> {
    const v = validatePlaceTower(state, payload, context.userId);
    if (!v.ok) return this.errorResult(v.error);
    const next = this.cloneState(state);
    const player = next.players.find((p) => p.playerId === context.userId)!;
    const cost = TOWER_STATS[payload.type].cost;
    player.gold -= cost;
    player.goldSpent = (player.goldSpent ?? 0) + cost;
    player.towersBuilt++;
    next.towers.push({
      id: next.nextTowerId++,
      ownerId: context.userId,
      type: payload.type,
      level: 1,
      x: payload.x,
      y: payload.y,
      invested: cost,
    });
    this.addLog(
      next,
      this.createLogEntry(
        'action',
        `Built a ${payload.type} tower at (${payload.x}, ${payload.y})`,
        { senderId: context.userId },
      ),
    );
    return this.successResult(next);
  }

  private upgradeTower(
    state: TowerDefenseState,
    context: GameActionContext,
    payload: TowerIdPayload,
  ): GameActionResult<TowerDefenseState> {
    const v = validateUpgradeTower(state, payload, context.userId);
    if (!v.ok) return this.errorResult(v.error);
    const next = this.cloneState(state);
    const player = next.players.find((p) => p.playerId === context.userId)!;
    const tower = next.towers.find((t) => t.id === payload.towerId)!;
    const cost = upgradeCost(tower);
    player.gold -= cost;
    player.goldSpent = (player.goldSpent ?? 0) + cost;
    tower.invested += cost;
    tower.level++;
    this.addLog(
      next,
      this.createLogEntry(
        'action',
        `Upgraded a ${tower.type} tower to level ${tower.level}`,
        { senderId: context.userId },
      ),
    );
    return this.successResult(next);
  }

  private sellTower(
    state: TowerDefenseState,
    context: GameActionContext,
    payload: TowerIdPayload,
  ): GameActionResult<TowerDefenseState> {
    const v = validateSellTower(state, payload, context.userId);
    if (!v.ok) return this.errorResult(v.error);
    const next = this.cloneState(state);
    const player = next.players.find((p) => p.playerId === context.userId)!;
    const idx = next.towers.findIndex((t) => t.id === payload.towerId);
    const [tower] = next.towers.splice(idx, 1);
    player.gold += sellValue(tower);
    this.addLog(
      next,
      this.createLogEntry('action', `Sold a ${tower.type} tower`, {
        senderId: context.userId,
      }),
    );
    return this.successResult(next);
  }

  private setTarget(
    state: TowerDefenseState,
    context: GameActionContext,
    payload: SetTargetPayload,
  ): GameActionResult<TowerDefenseState> {
    const v = validateSetTarget(state, payload, context.userId);
    if (!v.ok) return this.errorResult(v.error);
    const next = this.cloneState(state);
    const tower = next.towers.find((t) => t.id === payload.towerId)!;
    tower.target = payload.target;
    return this.successResult(next);
  }

  private endTurn(
    state: TowerDefenseState,
    context: GameActionContext,
  ): GameActionResult<TowerDefenseState> {
    const v = validateEndTurn(state, context.userId);
    if (!v.ok) return this.errorResult(v.error);
    const next = this.cloneState(state);
    next.endedThisRound.push(context.userId);
    this.advance(next, true);
    return this.successResult(next);
  }

  private forfeit(
    state: TowerDefenseState,
    context: GameActionContext,
  ): GameActionResult<TowerDefenseState> {
    const v = validateForfeit(state, context.userId);
    if (!v.ok) return this.errorResult(v.error);
    const next = this.cloneState(state);
    const player = next.players.find((p) => p.playerId === context.userId)!;
    player.alive = false;
    this.addLog(
      next,
      this.createLogEntry('system', 'A player left the defense.', {
        senderId: context.userId,
      }),
    );
    if (!next.players.some((p) => p.alive)) {
      this.finish(next, 'defeat');
      return this.successResult(next);
    }
    // Only hand over the turn if the leaver was the one on the clock.
    this.advance(next, !this.isAlive(next, next.currentTurnIndex));
    return this.successResult(next);
  }

  /**
   * Moves play on: resolves the wave once every living player has ended their
   * turn, otherwise (when `moveOn`) hands the clock to the next pending player.
   */
  private advance(state: TowerDefenseState, moveOn: boolean): void {
    const pending = state.players.filter(
      (p) => p.alive && !state.endedThisRound.includes(p.playerId),
    );
    if (pending.length === 0) {
      this.resolveWave(state);
      return;
    }
    if (moveOn) {
      state.currentTurnIndex = this.nextPendingIndex(state);
    }
  }

  private isAlive(state: TowerDefenseState, index: number): boolean {
    const id = state.playerOrder[index];
    return state.players.find((p) => p.playerId === id)?.alive === true;
  }

  private nextAliveIndex(state: TowerDefenseState, from: number): number {
    const n = state.playerOrder.length;
    for (let i = 1; i <= n; i++) {
      const idx = (from + i) % n;
      if (this.isAlive(state, idx)) return idx;
    }
    return from;
  }

  /** Next living player (after the current one) who has not ended their turn. */
  private nextPendingIndex(state: TowerDefenseState): number {
    const n = state.playerOrder.length;
    for (let i = 1; i <= n; i++) {
      const idx = (state.currentTurnIndex + i) % n;
      if (
        this.isAlive(state, idx) &&
        !state.endedThisRound.includes(state.playerOrder[idx])
      )
        return idx;
    }
    return state.currentTurnIndex;
  }

  private resolveWave(state: TowerDefenseState): void {
    const wave = state.wave;
    const playerCount = state.players.length;
    const sim = simulateWave(state.towers, wave, {
      mode: state.options.mode,
      playerCount,
      difficulty: state.options.difficulty,
      rules: RULES_VERSION,
    });
    const bonus = clearBonus(wave);

    for (const p of state.players) {
      p.gold += sim.goldEarned[p.playerId] ?? 0;
      p.kills += sim.killsByPlayer[p.playerId] ?? 0;
      if (p.alive) p.gold += bonus;
    }
    state.enemiesDefeated = (state.enemiesDefeated ?? 0) + sim.killed;
    state.baseHealth = Math.max(0, state.baseHealth - sim.baseDamage);
    state.lastWave = {
      wave,
      towers: structuredClone(state.towers),
      playerCount,
      mode: state.options.mode,
      rules: RULES_VERSION,
      difficulty: state.options.difficulty ?? 'normal',
      enemiesTotal: sim.enemiesTotal,
      killed: sim.killed,
      leaked: sim.leaked,
      baseDamage: sim.baseDamage,
      goldEarned: sim.goldEarned,
      killsByPlayer: sim.killsByPlayer,
      clearBonus: bonus,
    };
    this.addLog(
      state,
      this.createLogEntry(
        'system',
        `Wave ${wave}: ${sim.killed}/${sim.enemiesTotal} defeated, ${sim.baseDamage} base damage.`,
      ),
    );

    if (state.baseHealth <= 0) {
      // Endless runs have no last wave: surviving long enough counts as a win.
      const endless = state.options.mode === 'endless';
      this.finish(
        state,
        endless && wave - 1 >= ENDLESS_WIN_WAVES ? 'victory' : 'defeat',
      );
      return;
    }
    if (state.totalWaves > 0 && wave >= state.totalWaves) {
      this.finish(state, 'victory');
      return;
    }

    state.wave = wave + 1;
    state.endedThisRound = [];
    state.roundStarterIndex = this.nextAliveIndex(
      state,
      state.roundStarterIndex,
    );
    state.currentTurnIndex = state.roundStarterIndex;
  }

  private finish(state: TowerDefenseState, result: 'victory' | 'defeat'): void {
    state.phase = GAME_PHASE.GAME_OVER;
    state.result = result;
    this.addLog(
      state,
      this.createLogEntry(
        'system',
        result === 'victory'
          ? 'The base held. Victory!'
          : 'The base has fallen. Defeat.',
      ),
    );
  }
}
