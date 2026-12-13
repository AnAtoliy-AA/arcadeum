import type { OfflineGameEntry } from './offline-registry';

/** Offline entry for Pachisi: same engine and bot core as the server. */
export const pachisiOfflineEntry: OfflineGameEntry = {
  slug: 'pachisi',
  async createEngine() {
    const { PachisiEngine } =
      await import('@arcadeum/games-core/games/pachisi/pachisi.engine');
    return new PachisiEngine();
  },
  actions: {
    roll: { action: 'roll_dice' },
    move: {
      action: 'move_token',
      mapPayload: (p) => ({ tokenId: p.tokenId }),
    },
    pass: { action: 'pass_turn' },
    forfeit: { action: 'forfeit' },
  },
  async botDecide(state, _engine, botId) {
    const phase = (state as { phase?: string }).phase;
    if (phase === 'roll') return { action: 'roll_dice' };
    const { PachisiBot } =
      await import('@arcadeum/games-core/games/pachisi/pachisi-bot');
    const bot = new PachisiBot();
    const move = bot.pickMove(
      state as Parameters<typeof bot.pickMove>[0],
      botId,
    );
    return move
      ? { action: 'move_token', payload: { tokenId: move.tokenId } }
      : null;
  },
};
