import type { OfflineGameEntry } from './offline-registry';

/** Offline entry for Tower Defense: same engine and bot core as the server. */
export const towerDefenseOfflineEntry: OfflineGameEntry = {
  slug: 'tower-defense',
  async createEngine() {
    const { TowerDefenseEngine } =
      await import('@arcadeum/games-core/games/tower-defense/tower-defense.engine');
    return new TowerDefenseEngine();
  },
  actions: {
    place_tower: {
      action: 'place_tower',
      mapPayload: (p) => ({ type: p.type, x: p.x, y: p.y }),
    },
    upgrade_tower: {
      action: 'upgrade_tower',
      mapPayload: (p) => ({ towerId: p.towerId }),
    },
    sell_tower: {
      action: 'sell_tower',
      mapPayload: (p) => ({ towerId: p.towerId }),
    },
    set_target: {
      action: 'set_target',
      mapPayload: (p) => ({ towerId: p.towerId, target: p.target }),
    },
    end_turn: { action: 'end_turn' },
    forfeit: { action: 'forfeit' },
  },
  async botDecide(state, _engine, botId) {
    const { TowerDefenseBot } =
      await import('@arcadeum/games-core/games/tower-defense/tower-defense-bot');
    const bot = new TowerDefenseBot();
    const move = bot.pickMove(
      state as Parameters<typeof bot.pickMove>[0],
      botId,
    );
    return move
      ? {
          action: move.action,
          payload: move.payload as Record<string, unknown> | undefined,
        }
      : null;
  },
};
